'use client';

import { m } from 'framer-motion';
import type { CorpusData } from '@/lib/corpus';
import type { Camera } from '@/lib/camera';
import { onPlane, project } from '@/lib/iso';

/** Drawn in plane space (inside the iso transform), so the hulls lie flat on the plane. */
export function ClusterHulls({ categories, show }: { categories: CorpusData['categories']; show: boolean }) {
  return (
    <g aria-hidden>
      {categories.map((c, i) => (
        <m.path
          key={c.id}
          d={`M${c.hull.map((p) => p.join(',')).join('L')}Z`}
          fill={`var(--cat-${c.id})`}
          fillOpacity={0.1}
          stroke={`var(--cat-${c.id})`}
          strokeOpacity={0.7}
          strokeWidth={1.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={false}
          animate={{ pathLength: show ? 1 : 0, opacity: show ? 1 : 0 }}
          transition={{ duration: 0.6, delay: show ? 0.3 + i * 0.1 : 0, ease: 'easeOut' }}
        />
      ))}
    </g>
  );
}

/** Upright labels in stack space (outside the iso skew), placed by projecting each label anchor. */
export function ClusterLabels({ categories, show, camera }: { categories: CorpusData['categories']; show: boolean; camera: Camera }) {
  return (
    <m.g aria-hidden initial={false} animate={{ opacity: show ? 1 : 0 }} transition={{ duration: 0.4, delay: show ? 0.6 : 0 }}>
      {categories.map((c) => {
        const [x, y] = project(c.labelAt, 1, camera);
        return (
          <m.g key={c.id} initial={false} animate={{ x, y, opacity: onPlane(c.labelAt, camera) ? 1 : 0 }} transition={{ type: 'spring', stiffness: 80, damping: 22 }}>
            <text
              textAnchor="middle"
              y={-10}
              fontSize={14}
              fontWeight={500}
              letterSpacing="0.04em"
              fill="var(--strong)"
              stroke="var(--canvas)"
              strokeWidth={4}
              paintOrder="stroke"
              className="font-mono"
            >
              <tspan fill={`var(--cat-${c.id})`}>● </tspan>
              {c.label.toUpperCase()}
            </text>
          </m.g>
        );
      })}
    </m.g>
  );
}
