'use client';

import { memo, useCallback, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import type { CorpusData } from '@/lib/corpus';
import type { Stage } from '@/lib/describe';
import { gridLayout, nearestInDirection, TILE, type Direction, type GridLayout, type Pt } from '@/lib/layout';
import { fitCamera, IDENTITY } from '@/lib/camera';
import { isoMatrix, planeCenterY, planeTop, STACK, toScreen } from '@/lib/iso';
import { activeId, useExplainer } from '@/lib/state';
import { ChunkNode } from './ChunkNode';
import { ClusterHulls, ClusterLabels } from './ClusterHulls';
import { QueryLinks, QueryMarker } from './QueryLayer';

const KEY_DIR: Record<string, Direction> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
const GRID_LINES = [125, 250, 375, 500, 625, 750, 875];
const LIFT = { type: 'spring', stiffness: 90, damping: 20 } as const;

/** The live map rides on the current stage's plane; lower planes keep a faded copy of what they showed. */
export function MapViewport({ corpus, onOpenLayer }: { corpus: CorpusData; onOpenLayer: (layer: Stage) => void }) {
  const { state, dispatch } = useExplainer();
  const svgRef = useRef<SVGSVGElement>(null);
  const clipId = 'plane-clip' + useId().replace(/[^\w-]/g, ''); // React ids contain characters url(#…) rejects
  const [rovingIndex, setRovingIndex] = useState(0);
  const planeRef = useRef<SVGGElement>(null);
  const lightRef = useRef<SVGCircleElement>(null);
  const [ripples, setRipples] = useState<{ id: number; at: Pt }[]>([]);
  const reduced = useReducedMotion();
  const { stage } = state;
  const active = activeId(state);

  const grid = useMemo(() => gridLayout(corpus.chunks), [corpus]);
  const labels = useMemo(() => Object.fromEntries(corpus.categories.map((c) => [c.id, c.label])), [corpus]);
  const docSize = useMemo(() => {
    const n = new Map<string, number>();
    for (const c of corpus.chunks) n.set(c.docId, (n.get(c.docId) ?? 0) + 1);
    return n;
  }, [corpus]);

  const points = useMemo<Pt[]>(() => (stage === 1 ? grid.cards : corpus.chunks.map((c) => [c.x, c.y])), [stage, grid, corpus]);
  // Arrow keys follow what the eye sees on the tilted plane, not plane-space axes.
  const screenPoints = useMemo(() => points.map(toScreen), [points]);
  const positions = useMemo(() => new Map(corpus.chunks.map((c) => [c.id, [c.x, c.y] as Pt])), [corpus]);

  const query = stage === 4 && state.query.status === 'ready' ? state.query : null;
  const hits = useMemo(() => new Set(query?.topK.map((t) => t.id)), [query]);
  const camera = useMemo(
    () => (query ? fitCamera([query.at, ...query.topK.map((t) => positions.get(t.id)!)]) : IDENTITY),
    [query, positions],
  );

  const onKey = useCallback(
    (e: KeyboardEvent, i: number) => {
      const next =
        e.key in KEY_DIR
          ? nearestInDirection(screenPoints, i, KEY_DIR[e.key])
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? screenPoints.length - 1
              : null;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onOpenLayer(stage);
        return;
      }
      if (e.key === 'Escape') {
        // Two steppers exist (mobile tabs, desktop brackets); return to whichever is visible.
        const current = [...document.querySelectorAll<HTMLElement>('[data-stepper] [aria-current]')].find((el) => el.offsetParent !== null);
        current?.focus();
        return;
      }
      if (next === null) return;
      e.preventDefault();
      setRovingIndex(next);
      (svgRef.current?.querySelector(`[data-index="${next}"]`) as SVGGElement | null)?.focus();
    },
    [screenPoints, onOpenLayer, stage],
  );

  // Screen point → plane space, through every transform above the plane (lift, iso skew, layout scale).
  const toPlane = (e: { clientX: number; clientY: number }): Pt | null => {
    const ctm = planeRef.current?.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return p.x >= 0 && p.x <= 1000 && p.y >= 0 && p.y <= 1000 ? [p.x, p.y] : null;
  };

  // Written straight to the DOM: following the pointer must not re-render 200 nodes.
  const moveLight = (e: { clientX: number; clientY: number }) => {
    const el = lightRef.current;
    const p = toPlane(e);
    if (!el) return;
    if (p) {
      el.setAttribute('cx', String(p[0]));
      el.setAttribute('cy', String(p[1]));
    }
    el.style.opacity = p ? '1' : '0';
  };

  const ripple = (e: { clientX: number; clientY: number }) => {
    const at = toPlane(e);
    if (!at || reduced) return;
    const id = performance.now();
    setRipples((r) => [...r, { id, at }]);
  };

  return (
    <svg
      ref={svgRef}
      onPointerMove={moveLight}
      onPointerLeave={() => lightRef.current && (lightRef.current.style.opacity = '0')}
      viewBox={`0 0 ${STACK.width} ${STACK.height}`}
      className="absolute inset-0 h-full w-full overflow-visible select-none"
      data-stage={stage}
      role="group"
      aria-roledescription="map"
      aria-label={`Map of ${corpus.chunks.length} passages, on layer ${stage} of 4. Use arrow keys to move between passages, Enter to open the layer flat, Escape to leave.`}
      aria-describedby="map-description"
      onFocus={(e) => {
        const i = Number((e.target as Element).getAttribute('data-index'));
        if (!Number.isNaN(i)) setRovingIndex(i);
      }}
    >
      <StackPlanes stage={stage} corpus={corpus} grid={grid} onOpenLayer={onOpenLayer} />
      <m.g
        data-map-content
        initial={false}
        animate={{ y: planeTop(stage) - planeTop(1) }}
        transition={LIFT}
        onPointerDown={ripple}
        onClick={() => onOpenLayer(stage)}
        className="cursor-pointer"
      >
        <g ref={planeRef} transform={isoMatrix(1)}>
          <clipPath id={clipId}>
            <rect width={1000} height={1000} />
          </clipPath>
          <radialGradient id={`${clipId}-light`}>
            <stop offset="0" stopColor="var(--accent)" stopOpacity={0.22} />
            <stop offset="1" stopColor="var(--accent)" stopOpacity={0} />
          </radialGradient>
          <g aria-hidden clipPath={`url(#${clipId})`} className="pointer-events-none">
            <circle ref={lightRef} r={190} fill={`url(#${clipId}-light)`} className="map-light" />
            {ripples.map((r) => (
              <m.circle
                key={r.id}
                cx={r.at[0]}
                cy={r.at[1]}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                initial={{ r: 0, opacity: 0.9 }}
                animate={{ r: 160, opacity: 0 }}
                transition={{ duration: 0.6, ease: [0.2, 0.7, 0.3, 1] }}
                onAnimationComplete={() => setRipples((all) => all.filter((x) => x.id !== r.id))}
              />
            ))}
          </g>
          {/* Clip only while zoomed in, so focus rings at the plane's edge are never cut off otherwise. */}
          <g clipPath={query ? `url(#${clipId})` : undefined}>
            <m.g initial={false} animate={{ ...camera }} style={{ originX: 0, originY: 0 }} transition={{ type: 'spring', stiffness: 80, damping: 22 }}>
              <m.g aria-hidden initial={false} animate={{ opacity: stage === 1 ? 1 : 0 }} transition={{ duration: 0.3 }}>
                {grid.docs.map((d) => (
                  <rect key={d.docId} x={d.x} y={d.y} width={TILE} height={TILE} rx={6} fill="var(--canvas)" stroke="var(--faint)" vectorEffect="non-scaling-stroke" />
                ))}
              </m.g>
              <ClusterHulls categories={corpus.categories} show={stage >= 3} />
              {corpus.chunks.map((c, i) => (
                <ChunkNode
                  key={c.id}
                  chunk={c}
                  index={i}
                  grid={grid.cards[i]}
                  card={grid.card}
                  stage={stage}
                  dim={active !== null ? active !== c.id : query !== null && !hits.has(c.id)}
                  hot={active === c.id}
                  focusable={i === rovingIndex}
                  label={labels[c.category]}
                  docSize={docSize.get(c.docId)!}
                  dispatch={dispatch}
                  onKey={onKey}
                />
              ))}
              {query && <QueryLinks text={query.text} at={query.at} topK={query.topK} positions={positions} active={active} />}
            </m.g>
          </g>
        </g>
        <ClusterLabels categories={corpus.categories} show={stage >= 3} camera={camera} />
        {query && <QueryMarker key={query.text} text={query.text} at={query.at} camera={camera} />}
      </m.g>
    </svg>
  );
}

/** Plane outlines, 01–04 numbers, and faded copies of earlier stages. Clicking a plane opens it flat (LayerCard). */
const StackPlanes = memo(function StackPlanes({ stage, corpus, grid, onOpenLayer }: { stage: Stage; corpus: CorpusData; grid: GridLayout; onOpenLayer: (layer: Stage) => void }) {
  return (
    <g aria-hidden className="pointer-events-none">
      {([1, 2, 3, 4] as const).map((n) => {
        const current = n === stage;
        const c = planeCenterY(n);
        return (
          <g key={n}>
            <g transform={isoMatrix(n)} opacity={current ? 1 : n < stage ? 0.32 : 0.5}>
              <rect
                data-plane={n}
                // The attribute, not a class: a pointer-events class would override it, leaving empty planes clickable only on their outline.
                pointerEvents="all"
                className="cursor-pointer"
                onClick={() => onOpenLayer(n)}
                width={1000}
                height={1000}
                fill={n <= stage ? 'var(--raised)' : 'none'}
                stroke={current ? 'var(--strong)' : 'var(--faint)'}
                strokeWidth={current ? 1.25 : 1}
                vectorEffect="non-scaling-stroke"
              />
              {GRID_LINES.map((i) => (
                <path key={i} d={`M${i} 0V1000M0 ${i}H1000`} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
              ))}
              {n < stage && <Ghost n={n} corpus={corpus} grid={grid} />}
            </g>
            {/* Small screens only: on desktop the stage list beside the map labels each plane. */}
            <g className="lg:hidden">
              <text x={14} y={c + 5} fontSize={15} className="font-mono" fill={current ? 'var(--strong)' : 'var(--muted)'}>
                0{n}
              </text>
              <path d={`M58 ${c - 70}H50V${c + 70}H58`} fill="none" stroke={current ? 'var(--strong)' : 'var(--faint)'} vectorEffect="non-scaling-stroke" />
            </g>
          </g>
        );
      })}
    </g>
  );
});

/** What an earlier stage left behind on its plane. */
function Ghost({ n, corpus, grid }: { n: number; corpus: CorpusData; grid: GridLayout }) {
  if (n === 1)
    return grid.docs.map((d) => (
      <rect key={d.docId} x={d.x} y={d.y} width={TILE} height={TILE} rx={6} fill="var(--canvas)" stroke="var(--faint)" vectorEffect="non-scaling-stroke" />
    ));
  return (
    <>
      {n === 3 &&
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
      {corpus.chunks.map((c) => (
        <circle key={c.id} cx={c.x} cy={c.y} r={11} fill={n === 2 ? 'var(--muted)' : `var(--cat-${c.category})`} />
      ))}
    </>
  );
}
