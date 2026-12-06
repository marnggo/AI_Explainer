import type { Chunk } from './corpus';

export type Pt = [number, number];

const COLS = 5;
const ORIGIN = 40;
const PITCH = 184;
export const TILE = 168;
const PAD = 10;
const GAP = 8;

export interface GridLayout {
  /** Card center per chunk, same order as `chunks`. */
  cards: Pt[];
  card: { w: number; h: number };
  docs: { docId: string; x: number; y: number }[];
}

/** Stage 1: one tile per document (5 per row, corpus order), its passages as cards 2 across, top to bottom. */
export function gridLayout(chunks: Chunk[]): GridLayout {
  const docIds = [...new Set(chunks.map((c) => c.docId))];
  const maxPerDoc = Math.max(...docIds.map((d) => chunks.filter((c) => c.docId === d).length));
  const rows = Math.ceil(maxPerDoc / 2);
  const w = (TILE - 2 * PAD - GAP) / 2;
  const h = (TILE - 2 * PAD - (rows - 1) * GAP) / rows;
  const docs = docIds.map((docId, i) => ({ docId, x: ORIGIN + (i % COLS) * PITCH, y: ORIGIN + Math.floor(i / COLS) * PITCH }));
  const docAt = new Map(docs.map((d) => [d.docId, d]));
  const cards = chunks.map((c): Pt => {
    const d = docAt.get(c.docId)!;
    return [d.x + PAD + (c.chunkIndex % 2) * (w + GAP) + w / 2, d.y + PAD + Math.floor(c.chunkIndex / 2) * (h + GAP) + h / 2];
  });
  return { cards, card: { w, h }, docs };
}

export type Direction = 'left' | 'right' | 'up' | 'down';

/** Spatial keyboard nav: closest point in the pressed direction, off-axis distance weighted double. */
export function nearestInDirection(points: Pt[], from: number, dir: Direction): number {
  const [fx, fy] = points[from];
  let best = from;
  let bestScore = Infinity;
  points.forEach(([x, y], i) => {
    const dx = x - fx;
    const dy = y - fy;
    const [along, across] = dir === 'left' ? [-dx, dy] : dir === 'right' ? [dx, dy] : dir === 'up' ? [-dy, dx] : [dy, dx];
    if (along <= 0) return;
    const score = along + 2 * Math.abs(across);
    if (score < bestScore) [best, bestScore] = [i, score];
  });
  return best;
}
