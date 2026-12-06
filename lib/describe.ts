import type { CorpusData } from './corpus';

export type Stage = 1 | 2 | 3 | 4;

export const STAGES: { n: Stage; name: string }[] = [
  { n: 1, name: 'Chunk' },
  { n: 2, name: 'Embed' },
  { n: 3, name: 'Cluster' },
  { n: 4, name: 'Retrieve' },
];

const words = (s: string) => s.split(/\s+/).length;

function where(x: number, y: number): string {
  const v = y < 333 ? 'top' : y < 667 ? 'middle' : 'bottom';
  const h = x < 333 ? 'left' : x < 667 ? 'center' : 'right';
  if (v === 'middle' && h === 'center') return 'in the center';
  if (v === 'middle') return `on the ${h}`;
  if (h === 'center') return `at the ${v}`;
  return `in the ${v} ${h}`;
}

/** Plain-language summary of what the map shows, for "Describe this view" and the live region. */
export function describe(stage: Stage, corpus: CorpusData): string {
  const { chunks, categories, embedding } = corpus;
  const docs = new Set(chunks.map((c) => c.docId)).size;
  const lens = chunks.map((c) => words(c.text));
  if (stage === 1) {
    return `${docs} documents, chopped into short passages: ${chunks.length} passages total, ${Math.min(...lens)} to ${Math.max(...lens)} words apiece. Each tile is a document; each card inside a tile is a passage. No AI has read a word yet.`;
  }
  if (stage === 2) {
    return `Each of the ${chunks.length} passages is now a single dot. An embedding model turned every passage into a list of ${embedding.dims} numbers capturing the passage’s meaning. Similar meanings got similar numbers, so similar passages land close together. The map squashes ${embedding.dims} dimensions into two, so distances are rough.`;
  }
  const centroid = (id: string): [number, number] => {
    const pts = chunks.filter((c) => c.category === id);
    return [pts.reduce((s, c) => s + c.x, 0) / pts.length, pts.reduce((s, c) => s + c.y, 0) / pts.length];
  };
  const centers = categories.map((c) => ({ ...c, at: centroid(c.id) }));
  if (stage === 3) {
    const nearest = (x: number, y: number) =>
      centers.reduce((a, b) => (Math.hypot(x - a.at[0], y - a.at[1]) <= Math.hypot(x - b.at[0], y - b.at[1]) ? a : b)).id;
    const strays = chunks.filter((c) => nearest(c.x, c.y) !== c.category).length;
    const groups = centers
      .map((c) => `${c.label}, ${chunks.filter((p) => p.category === c.id).length} passages, ${where(...c.at)}`)
      .join('; ');
    return `Colors now show each passage's topic, and the topics clump into groups: ${groups}. ${strays} passages sit closer to another topic's group than the home group, because real documents overlap.`;
  }
  return `A question becomes a dot on the same map. The 5 passages closest in meaning get pulled, and only those 5 go to the AI to write the answer.`;
}
