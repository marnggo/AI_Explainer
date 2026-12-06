import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COS, PLANE, STACK, onPlane, planeTop, project, toScreen } from './iso';

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≉ ${b}`);

test('iso: plane corners land on the stack diamond', () => {
  const [tx, ty] = project([0, 0], 4);
  close(tx, STACK.cx);
  close(ty, planeTop(4));
  const [bx, by] = project([1000, 1000], 1);
  close(bx, STACK.cx);
  close(by, planeTop(1) + PLANE);
  close(project([1000, 0], 2)[0], STACK.cx + COS * PLANE);
  close(project([0, 1000], 2)[0], STACK.cx - COS * PLANE);
});

test('iso: the whole stack, with room for plane numbers, fits the viewBox', () => {
  assert.ok(planeTop(4) >= 40, 'room above the top plane for the query label');
  assert.ok(planeTop(1) + PLANE <= STACK.height);
  assert.ok(STACK.cx - COS * PLANE >= 70, 'room on the left for 01–04');
  assert.ok(STACK.cx + COS * PLANE <= STACK.width);
});

test('iso: camera applies before projection, and onPlane follows it', () => {
  const cam = { x: -500, y: -500, scale: 2 };
  assert.deepEqual(project([250, 250], 3, cam), project([0, 0], 3));
  assert.ok(onPlane([500, 500], cam));
  assert.ok(!onPlane([100, 100], cam));
});

test('iso: screen directions match what the eye sees', () => {
  // +u runs down-right on screen, +v runs down-left.
  const [ux, uy] = toScreen([100, 0]);
  const [vx, vy] = toScreen([0, 100]);
  assert.ok(ux > 0 && uy > 0 && vx < 0 && vy > 0);
});
