'use client';

import { m, useReducedMotion } from 'framer-motion';
import type { ScoredId } from '@/lib/corpus';
import type { Camera } from '@/lib/camera';
import { project } from '@/lib/iso';

interface LinkProps {
  text: string;
  at: [number, number];
  topK: ScoredId[];
  positions: Map<string, [number, number]>;
  active: string | null;
}

/** One connector per retrieved passage, strongest drawn first. Plane space, so the lines lie on the plane. */
export function QueryLinks({ text, at, topK, positions, active }: LinkProps) {
  const reduced = useReducedMotion();
  const [ax, ay] = at;
  const scores = topK.map((t) => t.score);
  const [lo, hi] = [Math.min(...scores), Math.max(...scores)];
  // Width/opacity span the top-5's own range so differences stay visible.
  const k = (s: number) => (hi > lo ? (s - lo) / (hi - lo) : 1);

  return (
    <g aria-hidden>
      {topK.map((t, i) => {
        const [x, y] = positions.get(t.id)!;
        const dim = active !== null && active !== t.id;
        return (
          <m.line
            key={text + t.id}
            x1={ax}
            y1={ay}
            x2={x}
            y2={y}
            stroke="var(--strong)"
            strokeLinecap="round"
            strokeWidth={1 + 2 * k(t.score)}
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: reduced ? 1 : 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: dim ? 0.08 : 0.3 + 0.6 * k(t.score) }}
            transition={{ duration: reduced ? 0.2 : 0.45, delay: reduced ? 0 : 0.35 + i * 0.06, ease: 'easeOut' }}
          />
        );
      })}
    </g>
  );
}

/** The question's marker: an upright pin standing on the plane, dropped from above. Stack space. */
export function QueryMarker({ text, at, camera }: { text: string; at: [number, number]; camera: Camera }) {
  const [x, y] = project(at, 1, camera);
  return (
    <m.g
      key={text}
      aria-hidden
      initial={{ x, y: y - 120, opacity: 0 }}
      animate={{ x, y, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
    >
      <line y1={-6} y2={-62} stroke="var(--strong)" strokeWidth={1.5} />
      <rect x={-3} y={-68} width={6} height={6} fill="var(--strong)" />
      <ellipse rx={13} ry={7.5} fill="var(--strong)" stroke="var(--canvas)" strokeWidth={3} />
      <ellipse rx={4} ry={2.3} fill="var(--canvas)" />
      <text
        x={10}
        y={-72}
        fontSize={14}
        fontWeight={500}
        letterSpacing="0.04em"
        fill="var(--strong)"
        stroke="var(--canvas)"
        strokeWidth={4}
        paintOrder="stroke"
        className="font-mono"
      >
        YOUR QUESTION
      </text>
    </m.g>
  );
}
