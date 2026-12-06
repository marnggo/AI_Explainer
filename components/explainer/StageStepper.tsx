'use client';

import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { CorpusData } from '@/lib/corpus';
import { STAGES, type Stage } from '@/lib/describe';
import { useExplainer } from '@/lib/state';
import { cn } from '@/lib/cn';

interface Props {
  /** `tabs`: compact row for small screens. `brackets`: one bracketed entry per stack plane, at `ys` (px). */
  variant: 'tabs' | 'brackets';
  corpus?: CorpusData | null;
  ys?: number[] | null;
}

/** Stage source of truth is scroll: clicking scrolls the step into view and the observer updates the stage. */
export function StageStepper({ variant, corpus, ys }: Props) {
  const { state } = useExplainer();
  const reduced = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const go = (n: Stage) => {
    document.getElementById(`step-${n}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  };

  const onKey = (e: KeyboardEvent, n: Stage) => {
    // The bracket list runs top (04) to bottom (01), so up/down move through it the way it reads.
    const keys: Record<string, number> = { ArrowRight: n + 1, ArrowLeft: n - 1, ArrowUp: n + 1, ArrowDown: n - 1, Home: 1, End: 4 };
    const next = keys[e.key];
    if (!next || next < 1 || next > 4) return;
    e.preventDefault();
    refs.current[next - 1]?.focus();
    go(next as Stage);
  };

  const button = (n: Stage, className: string, children: ReactNode) => (
    <button
      ref={(el) => {
        refs.current[n - 1] = el;
      }}
      type="button"
      aria-current={state.stage === n ? 'step' : undefined}
      tabIndex={state.stage === n ? 0 : -1}
      onClick={() => go(n)}
      onKeyDown={(e) => onKey(e, n)}
      className={className}
    >
      {children}
    </button>
  );

  if (variant === 'tabs')
    return (
      <nav aria-label="Explainer stages" data-stepper className="sticky top-12 z-20 border-b border-line bg-canvas lg:hidden">
        <ol className="grid grid-cols-4 gap-1.5 px-4 py-1.5">
          {STAGES.map(({ n, name }) => (
            <li key={n}>
              {button(
                n,
                cn('label flex h-7 w-full items-center justify-center gap-1.5 transition-colors duration-200', state.stage === n ? 'bg-strong text-canvas' : 'border border-line text-muted hover:border-muted hover:text-strong'),
                <>
                  <span className="tabular-nums">{n}</span>
                  {name}
                </>,
              )}
            </li>
          ))}
        </ol>
      </nav>
    );

  if (!ys || !corpus) return null;
  // On short screens the planes sit closer than one entry is tall: entries shrink to their names, and the
  // current stage's details move under the stage title instead.
  const gap = Math.abs(ys[0] - ys[1]);
  const tight = gap < 116;
  const h = tight ? Math.min(gap - 6, 40) : 116;
  return (
    <nav aria-label="Explainer stages" data-stepper className="absolute inset-0">
      {tight && (
        <p className="label flex flex-col gap-0.5 text-ink">
          <Items n={state.stage} corpus={corpus} />
        </p>
      )}
      <ol>
        {[...STAGES].reverse().map(({ n, name }) => {
          const current = state.stage === n;
          return (
            <li key={n} className="absolute inset-x-0" style={{ top: ys[n - 1] - h / 2, height: h }}>
              {button(
                n,
                'group flex h-full w-full gap-4 text-left',
                <>
                  <span
                    aria-hidden
                    className={cn(
                      'shrink-0 border-y border-r transition-[width,border-color] duration-300 ease-[cubic-bezier(.3,1.4,.5,1)]',
                      current ? 'w-3 border-strong' : 'w-2 border-faint group-hover:w-3 group-hover:border-muted',
                    )}
                  />
                  <span className={cn('flex min-w-0 flex-col gap-2', tight ? 'justify-center' : 'pt-0.5')}>
                    <span className={cn('label font-medium transition-[color,translate] duration-200', current ? 'text-strong' : 'text-muted group-hover:translate-x-0.5 group-hover:text-strong')}>{name}</span>
                    {!tight && (
                      <span className={cn('label flex flex-col gap-0.5', current ? 'text-ink' : 'text-muted')}>
                        <Items n={n} corpus={corpus} />
                      </span>
                    )}
                  </span>
                </>,
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** What each plane holds, in a line or five. */
function Items({ n, corpus }: { n: Stage; corpus: CorpusData }) {
  const { state } = useExplainer();
  const { chunks, categories, embedding } = corpus;
  if (n === 3)
    return categories.map((c) => (
      <span key={c.id} className="flex items-center gap-1.5 truncate">
        <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: `var(--cat-${c.id})` }} />
        {c.label}&ensp;{chunks.filter((x) => x.category === c.id).length}
      </span>
    ));
  if (n === 4 && state.query.status === 'ready')
    return state.query.topK.map((t) => {
      const c = chunks.find((x) => x.id === t.id)!;
      return (
        // Several hits often share a document, so the passage number keeps the entries apart; it never truncates.
        <span key={t.id} className="flex min-w-0 gap-1">
          <span className="truncate">{c.title},</span>
          <span className="shrink-0">passage {c.chunkIndex + 1}</span>
        </span>
      );
    });
  const words = chunks.map((c) => c.text.split(/\s+/).length);
  const lines = {
    1: [`${new Set(chunks.map((c) => c.docId)).size} documents`, `${chunks.length} passages`, `${Math.min(...words)}–${Math.max(...words)} words each`],
    2: [`${chunks.length} points`, `${embedding.dims} numbers each`, 'Squeezed into 2D'],
    4: ['Pick an example question', 'The 5 nearest passages', 'An answer citing them'],
  }[n as 1 | 2 | 4];
  return lines.map((l) => (
    <span key={l} className="truncate">
      {l}
    </span>
  ));
}
