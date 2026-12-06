/**
 * content/corpus/**.md → public/data/corpus.json (+ preview SVG and report for the Phase 2 human check).
 * Real embeddings when OPENAI_API_KEY is set (env or .env.local), deterministic hash embeddings otherwise.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import assert from 'node:assert/strict';
import { UMAP } from 'umap-js';
import { embedMany } from 'ai';
import { openai } from '@ai-sdk/openai';
import { DIMS, encodeVectors, decodeVectors, type CategoryId, type Chunk, type CorpusData, type EmbeddingModel } from '../lib/corpus';
import { hashEmbed } from '../lib/hash-embed';
import { cosineAll, topK } from '../lib/search';

try { process.loadEnvFile('.env.local'); } catch { /* no .env.local is fine */ }

const SRC = 'content/corpus';
const OUT = 'public/data/corpus.json';
const REPORT_DIR = 'icm/stages/02_corpus/output';
const LABELS: Record<CategoryId, string> = {
  deploy: 'Deployment & scaling',
  security: 'Security & identity',
  billing: 'Billing & quotas',
  observability: 'Monitoring & incidents',
  finetune: 'Fine-tuning & data',
};
const CATS = Object.keys(LABELS) as CategoryId[];
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

// ---------- 1. chunk ----------
/** One chunk per paragraph; a paragraph over 100 words is packed by sentence into ~80-word pieces. */
function chunkParagraph(p: string): string[] {
  if (words(p) <= 100) return [p];
  const out: string[] = [];
  let cur = '';
  for (const s of p.match(/[^.!?]+[.!?]+\s*/g) ?? [p]) {
    if (cur && words(cur + s) > 80) { out.push(cur.trim()); cur = ''; }
    cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const chunks: Omit<Chunk, 'x' | 'y'>[] = [];
for (const category of CATS) {
  for (const file of readdirSync(join(SRC, category)).filter((f) => f.endsWith('.md')).sort()) {
    const raw = readFileSync(join(SRC, category, file), 'utf8').replace(/\r\n/g, '\n');
    const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
    assert(fm, `${file}: missing frontmatter`);
    const title = fm[1].match(/^title:\s*(.+)$/m)?.[1].trim();
    assert(title, `${file}: missing title`);
    const docId = `${category}-${basename(file, '.md')}`;
    const paras = raw.slice(fm[0].length).split(/\n\s*\n/).map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean);
    paras.flatMap(chunkParagraph).forEach((text, chunkIndex) => {
      chunks.push({ id: `${docId}-${String(chunkIndex).padStart(2, '0')}`, docId, title, category, chunkIndex, text });
    });
  }
}

const presetSrc = readFileSync(join(SRC, 'presets.md'), 'utf8').replace(/\r\n/g, '\n');
const presetDefs = presetSrc.split(/^## /m).slice(1).map((block, i) => {
  const [question, ...rest] = block.split('\n');
  return { id: `preset-${i + 1}`, question: question.trim(), answer: rest.join('\n').trim() };
});

// ---------- 2. embed ----------
const useOpenAI = Boolean(process.env.OPENAI_API_KEY);
const model: EmbeddingModel = useOpenAI ? 'text-embedding-3-small' : 'hash-bow-v1';
const dims = DIMS[model];
const texts = [...chunks.map((c) => `${c.title}\n${c.text}`), ...presetDefs.map((p) => p.question)];
const embeddings: number[][] = useOpenAI
  ? (await embedMany({ model: openai.embeddingModel('text-embedding-3-small'), values: texts, dimensions: dims })).embeddings
  : texts.map((t) => hashEmbed(t));
assert(embeddings.every((e) => e.length === dims), `expected ${dims}-dim embeddings`);
const chunkVecs = embeddings.slice(0, chunks.length);

// ---------- 3. project to 2D ----------
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const raw2d = new UMAP({ nComponents: 2, nNeighbors: 15, minDist: 0.15, random: mulberry32(42) }).fit(chunkVecs);
const [minX, maxX] = [Math.min(...raw2d.map((p) => p[0])), Math.max(...raw2d.map((p) => p[0]))];
const [minY, maxY] = [Math.min(...raw2d.map((p) => p[1])), Math.max(...raw2d.map((p) => p[1]))];
const scale = 920 / Math.max(maxX - minX, maxY - minY); // same scale on both axes keeps distances honest
const offX = 40 + (920 - (maxX - minX) * scale) / 2;
const offY = 40 + (920 - (maxY - minY) * scale) / 2;
const placed: Chunk[] = chunks.map((c, i) => ({
  ...c,
  x: Math.round(offX + (raw2d[i][0] - minX) * scale),
  y: Math.round(offY + (raw2d[i][1] - minY) * scale),
}));

// ---------- 4. clusters: centroid, map outliers, hull ----------
type Pt = [number, number];
function convexHull(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: Pt[]) => {
    const h: Pt[] = [];
    for (const q of list) {
      while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop();
      h.push(q);
    }
    return h.slice(0, -1);
  };
  return [...half(p), ...half(p.reverse())];
}
const mean = (pts: Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
const centroids = Object.fromEntries(CATS.map((c) => [c, mean(placed.filter((p) => p.category === c).map((p) => [p.x, p.y]))])) as Record<CategoryId, Pt>;
const nearestCat = (p: Chunk) => CATS.reduce((best, c) =>
  Math.hypot(p.x - centroids[c][0], p.y - centroids[c][1]) < Math.hypot(p.x - centroids[best][0], p.y - centroids[best][1]) ? c : best);
const outliers = placed.filter((p) => nearestCat(p) !== p.category);

const categories: CorpusData['categories'] = CATS.map((id) => {
  const hull = convexHull(placed.filter((p) => p.category === id && nearestCat(p) === id).map((p) => [p.x, p.y]));
  return { id, label: LABELS[id], hull, labelAt: [Math.round(centroids[id][0]), Math.max(16, Math.min(...hull.map((h) => h[1])) - 18)] };
});

// ---------- 5. quantize + presets ----------
const vectors = encodeVectors(chunkVecs);
const matrix = decodeVectors(vectors);
assert.equal(matrix.length, placed.length * dims);
const maxErr = chunkVecs.flat().reduce((m, v, i) => Math.max(m, Math.abs(v - matrix[i] / 127)), 0);
assert(maxErr <= 0.5 / 127 + 1e-6, `int8 round-trip error ${maxErr}`);

const ids = placed.map((c) => c.id);
const presets: CorpusData['presets'] = presetDefs.map((p, i) => {
  const vector = encodeVectors([embeddings[chunks.length + i]]);
  const top = topK(cosineAll(decodeVectors(vector), matrix, dims), ids).map((t) => ({ id: t.id, score: Math.round(t.score * 1000) / 1000 }));
  const answer = p.answer.replace(/\[\[([\w-]+)\]\]/g, (_, cited: string) => {
    const rank = top.findIndex((t) => t.id === cited);
    assert(rank >= 0, `preset "${p.question}" cites ${cited}, not in its top 5: ${top.map((t) => t.id).join(', ')}`);
    return `[${rank + 1}]`;
  });
  return { id: p.id, question: p.question, vector, topK: top, answer };
});

// ---------- 6. write + self-check ----------
const data: CorpusData = {
  version: 1,
  generatedAt: new Date().toISOString(),
  embedding: { model, dims, encoding: 'int8-base64' },
  categories,
  chunks: placed,
  vectors,
  presets,
};
const json = JSON.stringify(data);
const bytes = Buffer.byteLength(json);
assert(bytes <= 500_000, `corpus.json is ${bytes} bytes, budget is 500 KB`);
assert(placed.length >= 180 && placed.length <= 220, `${placed.length} chunks, expected 180–220`);
assert.equal(new Set(ids).size, ids.length, 'duplicate chunk ids');
const badLen = placed.filter((c) => words(c.text) < 40 || words(c.text) > 100);
assert(!badLen.length, `chunks outside 40–100 words: ${badLen.map((c) => `${c.id}(${words(c.text)})`).join(', ')}`);
mkdirSync('public/data', { recursive: true });
writeFileSync(OUT, json);

// ---------- 7. human-check artifacts ----------
const PREVIEW: Record<CategoryId, string> = { deploy: '#2563eb', security: '#dc2626', billing: '#16a34a', observability: '#d97706', finetune: '#7c3aed' };
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="700" height="700" font-family="system-ui" font-size="18">
<rect width="1000" height="1000" fill="#fbfaf7"/>
${categories.map((c) => `<polygon points="${c.hull.map((p) => p.join(',')).join(' ')}" fill="${PREVIEW[c.id]}" fill-opacity="0.07" stroke="${PREVIEW[c.id]}" stroke-opacity="0.4"/>`).join('\n')}
${placed.map((c) => `<circle cx="${c.x}" cy="${c.y}" r="6" fill="${PREVIEW[c.category]}"><title>${c.id}</title></circle>`).join('\n')}
${categories.map((c) => `<text x="${c.labelAt[0]}" y="${c.labelAt[1]}" text-anchor="middle" fill="${PREVIEW[c.id]}" font-weight="600">${c.label.replace(/&/g, '&amp;')}</text>`).join('\n')}
</svg>\n`;
mkdirSync(REPORT_DIR, { recursive: true });
writeFileSync(join(REPORT_DIR, 'umap-preview.svg'), svg);

const report = `---
phase: 2
status: awaiting-review
---

# Corpus report

Generated by \`npm run corpus\` at ${data.generatedAt}. Re-running overwrites this file.

| | |
|---|---|
| Embedding model | \`${model}\`${useOpenAI ? '' : ' (seed mode — set OPENAI_API_KEY and re-run for real embeddings)'} |
| Chunks | ${placed.length} from ${new Set(placed.map((c) => c.docId)).size} docs |
| Words per chunk | ${Math.min(...placed.map((c) => words(c.text)))}–${Math.max(...placed.map((c) => words(c.text)))} |
| corpus.json | ${(bytes / 1024).toFixed(1)} KB raw |
| int8 max round-trip error | ${maxErr.toFixed(5)} |

## Chunks per topic

${CATS.map((c) => `- ${LABELS[c]}: ${placed.filter((p) => p.category === c).length}`).join('\n')}

## Map outliers (closer to another topic's 2D centroid): ${outliers.length}

${outliers.map((o) => `- \`${o.id}\` (${o.category}) sits nearer ${nearestCat(o)}`).join('\n') || '- none'}

## Preset top-5s

${presets.map((p) => `### ${p.question}\n\n${p.topK.map((t, i) => `${i + 1}. \`${t.id}\` ${t.score.toFixed(3)}`).join('\n')}`).join('\n\n')}

## Human check

1. Open \`umap-preview.svg\` — expect five visibly separate groups.
2. Read five random chunks in \`content/corpus/\` for realism; edit any file and re-run \`npm run corpus\`.
`;
writeFileSync(join(REPORT_DIR, 'corpus-report.md'), report);

console.log(`✓ ${OUT}: ${placed.length} chunks, ${(bytes / 1024).toFixed(1)} KB, model ${model}, ${outliers.length} map outliers`);
