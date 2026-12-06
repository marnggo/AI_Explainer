export type CategoryId = 'deploy' | 'security' | 'billing' | 'observability' | 'finetune';

/** Vector width per embedding model. Queries must be embedded with the corpus's model at this width. */
export const DIMS = { 'text-embedding-3-small': 256, 'hash-bow-v1': 1024 } as const;
export type EmbeddingModel = keyof typeof DIMS;

export interface Chunk {
  id: string;
  docId: string;
  title: string;
  category: CategoryId;
  chunkIndex: number;
  text: string;
  x: number;
  y: number;
}

export interface ScoredId {
  id: string;
  score: number;
}

export interface CorpusData {
  version: 1;
  generatedAt: string;
  embedding: {
    model: EmbeddingModel;
    dims: number;
    encoding: 'int8-base64';
  };
  categories: { id: CategoryId; label: string; hull: [number, number][]; labelAt: [number, number] }[];
  chunks: Chunk[];
  vectors: string;
  presets: { id: string; question: string; vector: string; topK: ScoredId[]; answer: string }[];
}

/** L2-normalized floats in [-1, 1] → int8, base64. */
export function encodeVectors(vectors: number[][]): string {
  const q = Int8Array.from(vectors.flat(), (v) => Math.max(-127, Math.min(127, Math.round(v * 127))));
  let s = '';
  for (const b of new Uint8Array(q.buffer)) s += String.fromCharCode(b);
  return btoa(s);
}

export function decodeVectors(b64: string): Int8Array {
  return Int8Array.from(atob(b64), (c) => (c.charCodeAt(0) << 24) >> 24);
}
