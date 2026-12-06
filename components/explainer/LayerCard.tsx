'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { m } from 'framer-motion';
import { X } from 'lucide-react';
import type { CorpusData } from '@/lib/corpus';
import { STAGES, type Stage } from '@/lib/describe';
import { gridLayout, TILE } from '@/lib/layout';
import { useExplainer } from '@/lib/state';

/** Flat (top-down) view of one stack layer, opened by clicking that layer. */
export function LayerCard({ layer, corpus, onClose }: { layer: Stage; corpus: CorpusData; onClose: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const leader = useLeader(cardRef, layer);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element;
      // Clicks on another layer re-open the card for that layer instead of closing it.
      if (!cardRef.current?.contains(t) && !t.closest('[data-plane], [data-map-content]')) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
      opener?.focus?.({ preventScroll: true }); // returning focus must not yank the page
    };
  }, [onClose]);

  const name = STAGES[layer - 1].name;
  return (
    <>
      {leader && (
        <svg aria-hidden className="pointer-events-none fixed inset-0 z-30 hidden h-screen w-screen lg:block">
          <m.path
            key={layer}
            d={`M${leader.x1} ${leader.y1}H${leader.x1 + 40}L${leader.x2} ${leader.y2}`}
            fill="none"
            stroke="var(--strong)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />
          <m.circle
            key={`dot-${layer}`}
            cx={leader.x2}
            cy={leader.y2}
            r={3}
            fill="var(--strong)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.15 }}
          />
        </svg>
      )}
      <m.div
        ref={cardRef}
        role="dialog"
        aria-labelledby="layer-card-title"
        initial={{ opacity: 0, scale: 0.96, x: 24 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        exit={{ opacity: 0, scale: 0.96, x: 24 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        style={{ transformOrigin: 'right center' }}
        className="fixed top-28 right-4 left-4 z-30 border border-strong bg-raised shadow-[0_12px_28px_-8px_rgb(0_0_0/0.18)] lg:top-[84px] lg:right-auto lg:left-[max(24px,calc(50vw-624px))] lg:w-[380px]"
      >
        <div className="flex items-center justify-between py-3.5 pr-4 pl-5">
          <h2 id="layer-card-title" className="flex items-start gap-1.5 text-strong">
            <span className="text-2xl leading-[30px] font-light">{name}</span>
            <span className="label font-medium">0{layer}</span>
          </h2>
          <button ref={closeRef} type="button" aria-label={`Close the ${name} layer`} onClick={onClose} className="group grid size-7 place-items-center text-strong transition-colors hover:text-accent">
            <X aria-hidden className="size-3.5 transition-transform duration-300 group-hover:rotate-90" />
          </button>
        </div>
        <div className="relative h-[330px] border-y border-line bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:20px_20px]">
          <Corner className="top-2.5 left-2.5" text="x 0" />
          <Corner className="top-2.5 right-2.5 flex-row-reverse" text="x 1000" />
          <Corner className="bottom-2.5 left-2.5" text={`dims ${corpus.embedding.dims}`} />
          <Corner className="right-2.5 bottom-2.5 flex-row-reverse" text={`n ${corpus.chunks.length}`} />
          <FlatLayer layer={layer} corpus={corpus} />
        </div>
        <div className="h-9" />
      </m.div>
    </>
  );
}

function Corner({ className, text }: { className: string; text: string }) {
  return (
    <span aria-hidden className={`label absolute z-10 flex items-center gap-2 text-muted ${className}`}>
      <span className="size-1.5 bg-muted" />
      {text}
    </span>
  );
}

/** The layer's content drawn flat in plane space. */
function FlatLayer({ layer, corpus }: { layer: Stage; corpus: CorpusData }) {
  const { state } = useExplainer();
  const grid = useMemo(() => gridLayout(corpus.chunks), [corpus]);
  const query = layer === 4 && state.query.status === 'ready' ? state.query : null;
  const hits = new Set(query?.topK.map((t) => t.id));
  const pos = (id: string) => corpus.chunks.find((c) => c.id === id)!;

  return (
    <svg viewBox="-20 -20 1040 1040" role="img" aria-label={`${STAGES[layer - 1].name} layer, seen from above`} className="absolute inset-0 h-full w-full p-6">
      {layer === 1 ? (
        <>
          {grid.docs.map((d) => (
            <rect key={d.docId} x={d.x} y={d.y} width={TILE} height={TILE} rx={6} fill="var(--canvas)" stroke="var(--faint)" vectorEffect="non-scaling-stroke" />
          ))}
          {grid.cards.map(([x, y], i) => (
            <rect key={i} x={x - grid.card.w / 2} y={y - grid.card.h / 2} width={grid.card.w} height={grid.card.h} rx={3} fill="var(--raised)" stroke="var(--faint)" vectorEffect="non-scaling-stroke" />
          ))}
        </>
      ) : (
        <>
          {layer >= 3 &&
            corpus.categories.map((c) => (
              <path
                key={c.id}
                d={`M${c.hull.map((p) => p.join(',')).join('L')}Z`}
                fill={`var(--cat-${c.id})`}
                fillOpacity={0.1}
                stroke={`var(--cat-${c.id})`}
                strokeOpacity={0.7}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          {query?.topK.map((t) => (
            <line key={t.id} x1={query.at[0]} y1={query.at[1]} x2={pos(t.id).x} y2={pos(t.id).y} stroke="var(--strong)" strokeOpacity={0.7} vectorEffect="non-scaling-stroke" />
          ))}
          {corpus.chunks.map((c) => (
            <circle
              key={c.id}
              cx={c.x}
              cy={c.y}
              r={11}
              fill={layer === 2 ? 'var(--muted)' : `var(--cat-${c.category})`}
              opacity={query && !hits.has(c.id) ? 0.2 : 1}
            />
          ))}
          {query && <circle cx={query.at[0]} cy={query.at[1]} r={16} fill="var(--strong)" stroke="var(--raised)" strokeWidth={6} />}
          {layer >= 3 &&
            corpus.categories.map((c) => (
              <text
                key={c.id}
                x={c.labelAt[0]}
                y={c.labelAt[1] - 18}
                textAnchor="middle"
                fontSize={26}
                fontWeight={500}
                letterSpacing="0.04em"
                fill="var(--strong)"
                stroke="var(--raised)"
                strokeWidth={8}
                paintOrder="stroke"
                className="font-mono"
              >
                {c.label.toUpperCase()}
              </text>
            ))}
        </>
      )}
    </svg>
  );
}

/** Screen coordinates for the line joining the card's right edge to the left corner of its layer. */
function useLeader(cardRef: RefObject<HTMLDivElement | null>, layer: Stage) {
  const [pts, setPts] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  useLayoutEffect(() => {
    const update = () => {
      const card = cardRef.current;
      const plane = document.querySelector<SVGGraphicsElement>(`[data-plane="${layer}"]`);
      const ctm = plane?.getScreenCTM();
      if (!card || !ctm) return setPts(null);
      // The card's resting box: drop its entrance transform for one synchronous read, so the line needs no wait.
      // (offsetTop on a fixed element is scroll-relative in Firefox, so it can't be used here.)
      const t = card.style.transform;
      card.style.transform = 'none';
      const r = card.getBoundingClientRect();
      card.style.transform = t;
      // The plane's left corner, mapped from plane space; bounding boxes of transformed SVG differ across browsers.
      const corner = new DOMPoint(0, 1000).matrixTransform(ctm);
      setPts({ x1: r.right, y1: r.top + r.height / 2, x2: corner.x, y2: corner.y });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update);
    };
  }, [cardRef, layer]);
  return pts;
}
