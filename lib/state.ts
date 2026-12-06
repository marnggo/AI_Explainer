'use client';

import { createContext, useContext, type Dispatch } from 'react';
import type { ScoredId } from './corpus';
import type { Stage } from './describe';

/** A worked example: a precomputed question, its 5 retrieved passages and the answer written from them. */
export type QueryState = { status: 'idle' } | { status: 'ready'; text: string; topK: ScoredId[]; at: [number, number]; answer: string };

export interface ExplainerState {
  stage: Stage;
  hoveredId: string | null;
  focusedId: string | null;
  query: QueryState;
}

export type Action =
  | { type: 'stage'; stage: Stage }
  | { type: 'hover'; id: string | null }
  | { type: 'focus'; id: string | null }
  | { type: 'query'; query: QueryState };

export const initialState: ExplainerState = {
  stage: 1,
  hoveredId: null,
  focusedId: null,
  query: { status: 'idle' },
};

export function reducer(s: ExplainerState, a: Action): ExplainerState {
  switch (a.type) {
    case 'stage':
      return s.stage === a.stage ? s : { ...s, stage: a.stage };
    case 'hover':
      return { ...s, hoveredId: a.id };
    case 'focus':
      return { ...s, focusedId: a.id };
    case 'query':
      return { ...s, query: a.query };
  }
}

/** Linked brushing: pointer wins over keyboard. */
export const activeId = (s: ExplainerState) => s.hoveredId ?? s.focusedId;

export const ExplainerContext = createContext<{ state: ExplainerState; dispatch: Dispatch<Action> } | null>(null);

export function useExplainer() {
  const ctx = useContext(ExplainerContext);
  if (!ctx) throw new Error('useExplainer outside <Explainer>');
  return ctx;
}
