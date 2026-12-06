'use client';

import { m } from 'framer-motion';
import type { CorpusData, ScoredId } from '@/lib/corpus';
import { activeId, useExplainer } from '@/lib/state';
import { cn } from '@/lib/cn';

export function CitationPanel({ topK, corpus }: { topK: ScoredId[]; corpus: CorpusData }) {
  const { state, dispatch } = useExplainer();
  const active = activeId(state);
  const labels = Object.fromEntries(corpus.categories.map((c) => [c.id, c.label]));
  const best = topK[0]?.score || 1;

  return (
    <section aria-labelledby="sources-title">
      <h3 id="sources-title" className="text-sm font-medium text-strong">
        The 5 passages pulled, closest first
      </h3>
      <ol className="mt-2.5">
        {topK.map((t, i) => {
          const c = corpus.chunks.find((x) => x.id === t.id)!;
          const on = active === t.id;
          return (
            <m.li
              key={t.id}
              id={`cite-${i + 1}`}
              tabIndex={0}
              aria-label={`Source ${i + 1}, from “${c.title}”`}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 + i * 0.05, duration: 0.3 }}
              onPointerEnter={() => dispatch({ type: 'hover', id: t.id })}
              onPointerLeave={() => dispatch({ type: 'hover', id: null })}
              onFocus={() => dispatch({ type: 'focus', id: t.id })}
              onBlur={() => dispatch({ type: 'focus', id: null })}
              className={cn('cursor-default border-t py-3.5 transition-[padding,border-color] duration-200 ease-out', on ? 'border-accent pl-3' : 'border-line')}
            >
              <div className="flex items-center gap-2.5">
                <span className={cn('text-xs font-medium tabular-nums', on ? 'text-accent' : 'text-muted')}>{i + 1}</span>
                {/* Closeness relative to the best match: raw scores depend on the model and mean little to a reader. */}
                <span aria-hidden className="h-0.5 w-16 bg-line">
                  <span
                    className={cn('bar-in block h-full origin-left transition-colors', on ? 'bg-accent' : 'bg-strong')}
                    style={{ width: `${(Math.max(0, t.score) / best) * 100}%`, animationDelay: `${450 + i * 60}ms` }}
                  />
                </span>
              </div>
              <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className={cn('text-sm font-medium', on ? 'text-accent' : 'text-strong')}>{c.title}</span>
                <span className="flex items-center gap-1.5 text-xs text-muted">
                  <span aria-hidden className="size-1.5 rounded-full" style={{ background: `var(--cat-${c.category})` }} />
                  {labels[c.category]}, passage {c.chunkIndex + 1}
                </span>
              </p>
              <p className="mt-1.5 text-[13px] leading-5">{c.text}</p>
            </m.li>
          );
        })}
      </ol>
    </section>
  );
}
