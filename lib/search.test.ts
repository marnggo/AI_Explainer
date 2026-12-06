import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cosineAll, topK, weightedCentroid } from './search';
import { encodeVectors, decodeVectors } from './corpus';

test('weighted centroid leans toward the stronger match; falls back to the mean', () => {
  assert.deepEqual(weightedCentroid([[0, 0], [100, 0]], [0.75, 0.25]), [25, 0]);
  assert.deepEqual(weightedCentroid([[0, 0], [100, 100]], [-0.2, 0]), [50, 50]);
});

test('cosine ranks the matching row first, scores in [-1, 1]', () => {
  const rows = [[1, 0], [0, 1], [-1, 0], [0.6, 0.8]];
  const m = decodeVectors(encodeVectors(rows));
  const scores = cosineAll([0.6, 0.8], m, 2);
  assert.deepEqual(topK(scores, ['a', 'b', 'c', 'd'], 2).map((t) => t.id), ['d', 'b']);
  assert(Math.abs(scores[2] - -0.6) < 0.01);
  assert(Math.abs(scores[3] - 1) < 0.01);
});

test('zero vectors score 0 instead of NaN', () => {
  assert.equal(cosineAll([0, 0], decodeVectors(encodeVectors([[1, 0]])), 2)[0], 0);
});
