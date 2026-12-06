import type { ScoredId } from './corpus';

/** Cosine similarity of `query` against every row of `matrix` (row-major, `dims` wide). */
export function cosineAll(query: ArrayLike<number>, matrix: Int8Array, dims: number): Float32Array {
  const n = matrix.length / dims;
  const out = new Float32Array(n);
  let qq = 0;
  for (let d = 0; d < dims; d++) qq += query[d] * query[d];
  for (let i = 0; i < n; i++) {
    let dot = 0;
    let vv = 0;
    for (let d = 0, o = i * dims; d < dims; d++) {
      const v = matrix[o + d];
      dot += query[d] * v;
      vv += v * v;
    }
    out[i] = qq && vv ? dot / Math.sqrt(qq * vv) : 0;
  }
  return out;
}

/** Query's 2D spot: similarity-weighted average of its neighbors' positions (plain mean if no positive score). */
export function weightedCentroid(points: [number, number][], scores: number[]): [number, number] {
  const w = scores.map((s) => Math.max(s, 0));
  const sum = w.reduce((a, b) => a + b, 0);
  const wt = sum ? w.map((x) => x / sum) : w.map(() => 1 / w.length);
  return [points.reduce((a, p, i) => a + p[0] * wt[i], 0), points.reduce((a, p, i) => a + p[1] * wt[i], 0)];
}

export function topK(scores: Float32Array, ids: string[], k = 5): ScoredId[] {
  return Array.from(scores, (score, i) => ({ id: ids[i], score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
