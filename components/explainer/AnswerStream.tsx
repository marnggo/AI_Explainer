'use client';

import type { CorpusData, ScoredId } from '@/lib/corpus';
import { useExplainer } from '@/lib/state';

/** Answer text with every valid `[n]` turned into a link-like button that jumps to (and brushes) source n. */
export function AnswerStream({ text, topK, corpus }: { text: string; topK: ScoredId[]; corpus: CorpusData }) {
  const { dispatch } = useExplainer();

  const parts = text.split(/\s?(\[\d+\])/); // the space before a marker goes, so the superscript hugs its word
  return (
    <p className="mt-2.5 text-[17px] leading-7 text-strong">
      {parts.map((part, i) => {
        const n = Number(part.match(/^\[(\d+)\]$/)?.[1]);
        const hit = topK[n - 1];
        if (!hit) return part;
        const title = corpus.chunks.find((c) => c.id === hit.id)?.title;
        return (
          <button
            key={i}
            type="button"
            aria-label={`Source ${n}: ${title}`}
            onClick={() => document.getElementById(`cite-${n}`)?.focus()}
            onPointerEnter={() => dispatch({ type: 'hover', id: hit.id })}
            onPointerLeave={() => dispatch({ type: 'hover', id: null })}
            className="ml-px align-super text-[11px] font-medium text-accent tabular-nums hover:underline"
          >
            {n}
          </button>
        );
      })}
    </p>
  );
}
