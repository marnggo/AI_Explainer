'use client';

import { memo, type Dispatch, type KeyboardEvent } from 'react';
import { m } from 'framer-motion';
import type { Chunk } from '@/lib/corpus';
import type { Pt } from '@/lib/layout';
import type { Stage } from '@/lib/describe';
import type { Action } from '@/lib/state';
import { cn } from '@/lib/cn';

interface Props {
  chunk: Chunk;
  index: number;
  grid: Pt;
  card: { w: number; h: number };
  stage: Stage;
  dim: boolean;
  hot: boolean;
  focusable: boolean;
  label: string;
  docSize: number;
  dispatch: Dispatch<Action>;
  onKey: (e: KeyboardEvent, index: number) => void;
}

const SPRING = { type: 'spring', stiffness: 120, damping: 20 } as const;

/** One persistent element per passage: a card in stage 1 that collapses into its dot from stage 2 on. */
export const ChunkNode = memo(function ChunkNode({ chunk, index, grid, card, stage, dim, hot, focusable, label, docSize, dispatch, onKey }: Props) {
  const isCard = stage === 1;
  const [x, y] = isCard ? grid : [chunk.x, chunk.y];
  const { w, h } = card;
  return (
    <m.g
      className={cn('map-node', dim && 'is-dim', hot && 'is-hot')}
      data-index={index}
      role="button"
      tabIndex={focusable ? 0 : -1}
      aria-label={`Passage ${chunk.chunkIndex + 1} of ${docSize} from “${chunk.title}”, ${label}`}
      initial={false}
      animate={{ x, y }}
      transition={{ ...SPRING, delay: index * 0.002 }}
      onPointerEnter={() => dispatch({ type: 'hover', id: chunk.id })}
      onPointerLeave={() => dispatch({ type: 'hover', id: null })}
      onFocus={() => dispatch({ type: 'focus', id: chunk.id })}
      onBlur={() => dispatch({ type: 'focus', id: null })}
      onKeyDown={(e) => onKey(e, index)}
    >
      <g className="brush">
        <m.g initial={false} animate={{ scale: isCard ? 1 : 0.15, opacity: isCard ? 1 : 0 }} transition={{ ...SPRING, delay: index * 0.002 }}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill="var(--raised)" stroke="var(--faint)" vectorEffect="non-scaling-stroke" />
          {[0.78, 0.9, 0.55].map((f, i) => (
            <rect key={i} x={-w / 2 + 6} y={-h / 2 + 6 + i * 7} width={(w - 12) * f} height={3} rx={1.5} fill="var(--line)" />
          ))}
        </m.g>
        <m.circle
          r={11}
          className="dot"
          style={stage >= 3 ? { fill: `var(--cat-${chunk.category})` } : undefined}
          initial={false}
          animate={{ opacity: isCard ? 0 : 1 }}
          transition={{ duration: 0.3, delay: isCard ? 0 : 0.15 + index * 0.002 }}
        />
      </g>
      <rect className="ring ring-card" x={-w / 2 - 3} y={-h / 2 - 3} width={w + 6} height={h + 6} rx={5} />
      <circle className="ring ring-dot" r={18} />
      {!isCard && <circle r={20} fill="transparent" />}
    </m.g>
  );
});
