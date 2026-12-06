import type { Pt } from './layout';
import { IDENTITY, type Camera } from './camera';

/**
 * The "exploded stack": four map planes (1 = Chunk at the bottom, 4 = Retrieve on top) drawn isometrically.
 * Plane space is the usual 1000×1000 map; everything here is in the stack SVG's own units.
 */
export const COS = Math.sqrt(3) / 2;
export const PLANE = 400; // edge of one plane after projection
const K = PLANE / 1000;
export const STACK = { width: 800, height: 1050, cx: 430, gap: 190, top: 60 } as const;

export const planeTop = (n: number) => STACK.top + (4 - n) * STACK.gap;
export const planeCenterY = (n: number) => planeTop(n) + PLANE / 2;

/** SVG transform that lays plane-space (0..1000) onto plane n. Same math as `project`. */
export const isoMatrix = (n: number) => `matrix(${COS * K} ${0.5 * K} ${-COS * K} ${0.5 * K} ${STACK.cx} ${planeTop(n)})`;

/** Plane-space point (after the plane's camera) → stack SVG coordinates. */
export function project([u, v]: Pt, n: number, cam: Camera = IDENTITY): Pt {
  const x = u * cam.scale + cam.x;
  const y = v * cam.scale + cam.y;
  return [STACK.cx + (x - y) * COS * K, planeTop(n) + (x + y) * 0.5 * K];
}

/** Direction-only projection for arrow-key navigation: "up" means up on screen, not up in plane space. */
export const toScreen = ([u, v]: Pt): Pt => [(u - v) * COS, (u + v) * 0.5];

/** True when a camera-transformed plane-space point is still on the plane (labels outside it are hidden). */
export const onPlane = ([u, v]: Pt, cam: Camera = IDENTITY) => {
  const x = u * cam.scale + cam.x;
  const y = v * cam.scale + cam.y;
  return x >= 0 && x <= 1000 && y >= 0 && y <= 1000;
};
