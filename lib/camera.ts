import type { Pt } from './layout';

/** Applied as translate(x, y) scale(scale) with origin 0,0 on a 1000×1000 view. */
export interface Camera {
  x: number;
  y: number;
  scale: number;
}

export const IDENTITY: Camera = { x: 0, y: 0, scale: 1 };
const VIEW = 1000;

/** Zoom so `points` (plus padding) fill the view, never past `maxScale`, never showing outside the map. */
export function fitCamera(points: Pt[], pad = 80, maxScale = 2.5): Camera {
  if (!points.length) return IDENTITY;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(maxScale, Math.max(1, VIEW / (Math.max(x1 - x0, y1 - y0) + 2 * pad)));
  const clamp = (t: number) => Math.min(0, Math.max(VIEW - VIEW * scale, t));
  return { scale, x: clamp(VIEW / 2 - scale * (x0 + x1) / 2), y: clamp(VIEW / 2 - scale * (y0 + y1) / 2) };
}
