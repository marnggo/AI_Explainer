import { DIMS } from './corpus';

// Seed-mode embedder: feature-hashed bag of words. Deterministic and offline; lexical, not semantic.
// 1024 buckets, not 256: the ~1.8k-word vocabulary collides too often at 256 and rankings turn to noise.
const STOP = new Set(
  ('a an and are as at be been before by can do does each for from has have how if in into is it its may more most ' +
    'much no not of on one only or our over per should so such than that the their them then there these they this ' +
    'those through to too under up use used using was we what when where whether which while who why will with ' +
    'within without would you your orrery').split(' '),
);

function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

export function hashEmbed(text: string, dims: number = DIMS['hash-bow-v1']): number[] {
  const tf = new Map<string, number>();
  for (let w of text.toLowerCase().match(/[a-z0-9]+/g) ?? []) {
    if (STOP.has(w) || w.length < 2) continue;
    if (w.length > 4 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
    tf.set(w, (tf.get(w) ?? 0) + 1);
  }
  const v = new Array<number>(dims).fill(0);
  for (const [w, n] of tf) {
    const h = fnv1a(w);
    v[h % dims] += (h & 0x80000000 ? -1 : 1) * (1 + Math.log(n));
  }
  const norm = Math.hypot(...v) || 1;
  return v.map((x) => x / norm);
}
