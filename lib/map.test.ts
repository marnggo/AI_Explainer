import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gridLayout, nearestInDirection, TILE, type Pt } from './layout';
import { fitCamera, IDENTITY } from './camera';
import { describe } from './describe';
import type { CorpusData } from './corpus';

const corpus: CorpusData = JSON.parse(readFileSync('public/data/corpus.json', 'utf8'));

test('grid: every card inside its document tile, inside the view, no two cards overlap', () => {
  const { cards, card, docs } = gridLayout(corpus.chunks);
  const tile = new Map(docs.map((d) => [d.docId, d]));
  corpus.chunks.forEach((c, i) => {
    const d = tile.get(c.docId)!;
    const [x, y] = cards[i];
    assert(x - card.w / 2 >= d.x && x + card.w / 2 <= d.x + TILE && y - card.h / 2 >= d.y && y + card.h / 2 <= d.y + TILE, c.id);
    assert(x > 0 && x < 1000 && y > 0 && y < 1000, c.id);
  });
  assert.equal(new Set(cards.map((p) => p.join())).size, cards.length);
});

test('spatial nav moves the right way and stays put at an edge', () => {
  const pts: Pt[] = [[500, 500], [600, 510], [400, 500], [500, 300], [500, 700], [900, 100]];
  assert.equal(nearestInDirection(pts, 0, 'right'), 1);
  assert.equal(nearestInDirection(pts, 0, 'left'), 2);
  assert.equal(nearestInDirection(pts, 0, 'up'), 3);
  assert.equal(nearestInDirection(pts, 0, 'down'), 4);
  assert.equal(nearestInDirection(pts, 5, 'right'), 5);
});

test('camera: identity for the whole map, zooms in on a small cluster, stays inside the map', () => {
  assert.deepEqual(fitCamera([[0, 0], [1000, 1000]]), IDENTITY);
  const cam = fitCamera([[480, 480], [520, 520]]);
  assert.equal(cam.scale, 2.5);
  assert.equal(cam.x + cam.scale * 500, 500); // cluster center lands at view center
  const edge = fitCamera([[10, 10], [40, 40]]);
  assert.equal(edge.x, 0);
  assert.equal(edge.y, 0);
});

test('describe names counts for stage 1 and every topic for stage 3', () => {
  assert.match(describe(1, corpus), new RegExp(`${corpus.chunks.length} passages`));
  const s3 = describe(3, corpus);
  for (const c of corpus.categories) assert(s3.includes(c.label), c.label);
});
