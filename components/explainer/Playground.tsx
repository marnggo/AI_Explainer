'use client';

import { useEffect, useMemo } from 'react';
import type { CorpusData, ScoredId } from '@/lib/corpus';
import { weightedCentroid } from '@/lib/search';
import { useExplainer } from '@/lib/state';
import { cn } from '@/lib/cn';
import { CitationPanel } from './CitationPanel';
import { AnswerStream } from './AnswerStream';

type Preset = CorpusData['presets'][number];

/** Three worked examples, precomputed offline: picking one drops it on the map and shows what retrieval returned. */
export function Playground({ corpus }: { corpus: CorpusData }) {
  const { state, dispatch } = useExplainer();
  const { query, stage } = state;

  const positions = useMemo(() => new Map(corpus.chunks.map((c) => [c.id, [c.x, c.y] as [number, number]])), [corpus]);

  const show = (p: Preset) => {
    const at = weightedCentroid(
      p.topK.map((t: ScoredId) => positions.get(t.id)!),
      p.topK.map((t: ScoredId) => t.score),
    );
    dispatch({ type: 'query', query: { status: 'ready', text: p.question, topK: p.topK, at, answer: p.answer } });
  };

  // Arriving at the last step plays the first example, so the map never sits empty there.
  useEffect(() => {
    if (stage === 4 && query.status === 'idle') show(corpus.presets[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  return (
    <div className="mt-10 space-y-8">
      <div role="group" aria-label="Example questions" className="space-y-1">
        {corpus.presets.map((p) => {
          const current = query.status === 'ready' && query.text === p.question;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={current}
              onClick={() => show(p)}
              className={cn(
                'block w-full border-l-2 py-2 pr-2 text-left text-[15px] leading-[22px] transition-[padding,color,border-color] duration-200 ease-out',
                current ? 'border-accent pl-6 text-strong' : 'border-line pl-4 text-muted hover:border-muted hover:pl-5 hover:text-strong',
              )}
            >
              {p.question}
            </button>
          );
        })}
      </div>

      {query.status === 'ready' && (
        <>
          <section aria-labelledby="answer-title">
            <h3 id="answer-title" className="text-sm font-medium text-strong">
              The answer, built from these five passages and nothing else
            </h3>
            <AnswerStream key={query.text} text={query.answer} topK={query.topK} corpus={corpus} />
          </section>
          <CitationPanel key={query.text} topK={query.topK} corpus={corpus} />
        </>
      )}
    </div>
  );
}
