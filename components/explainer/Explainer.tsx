'use client';

import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'framer-motion';
import type { CorpusData } from '@/lib/corpus';
import { describe, STAGES, type Stage } from '@/lib/describe';
import { planeCenterY, STACK } from '@/lib/iso';
import { ExplainerContext, initialState, reducer } from '@/lib/state';
import { cn } from '@/lib/cn';
import { Playground } from './Playground';
import { StageStepper } from './StageStepper';
import { ScrollSteps } from './ScrollSteps';
import { MapViewport } from './MapViewport';
import { LayerCard } from './LayerCard';
import { ThemeToggle } from './ThemeToggle';

export function Explainer() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [corpus, setCorpus] = useState<CorpusData | null>(null);
  const [error, setError] = useState(false);
  const [layer, setLayer] = useState<Stage | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const bracketYs = usePlaneCenters(mapRef, navRef);
  const closeLayer = useCallback(() => setLayer(null), []);

  useEffect(() => {
    fetch('/data/corpus.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setCorpus, () => setError(true));
  }, []);

  const stageName = STAGES[state.stage - 1].name;
  const { query } = state;
  let announcement = corpus ? `Stage ${state.stage} of 4, ${stageName}. ${describe(state.stage, corpus).split('. ')[0]}.` : '';
  if (corpus && state.stage === 4 && query.status === 'ready') {
    const best = corpus.chunks.find((c) => c.id === query.topK[0].id);
    announcement = `Example: ${query.text} ${query.topK.length} passages retrieved, closest “${best?.title}”.`;
  }

  return (
    <ExplainerContext.Provider value={{ state, dispatch }}>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation} strict>
          <header className="sticky top-0 z-30 h-12 border-b border-line bg-canvas">
            <div className="mx-auto flex h-full max-w-[1440px] items-center gap-6 px-4 lg:px-10">
              <p className="mr-auto text-[13px] text-muted">
                Designed and built by <span className="font-medium text-strong">Marn</span>
              </p>
              <Credits className="hidden gap-5 sm:flex" />
              <ThemeToggle />
            </div>
          </header>
          <main>
            <StageStepper variant="tabs" />
            <div className="mx-auto grid max-w-[1440px] gap-x-8 px-4 md:grid-cols-[300px_minmax(0,1fr)] lg:gap-x-10 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[420px_minmax(0,1fr)] lg:px-10">
              {/* With the chat open, the stack slides left over the (hidden) narrative so it stays beside the drawer. */}
              <div
                className={cn(
                  // From md the map sits beside the text (below the stage tabs); from lg the tabs give way to the stage list.
                  'sticky top-[5.5rem] z-10 -mx-4 h-[42vh] border-b border-line bg-canvas px-4 py-3 md:order-last md:mx-0 md:h-[calc(100vh-5.5rem)] md:border-0 md:px-0 md:py-6 lg:top-12 lg:h-[calc(100vh-3rem)]',
                )}
              >
                <div className="flex h-full gap-6">
                  <figure ref={mapRef} className="relative min-w-0 flex-1">
                    {corpus ? (
                      <MapViewport corpus={corpus} onOpenLayer={setLayer} />
                    ) : (
                      <div className="label grid h-full place-items-center text-muted">
                        {error ? 'The map couldn’t load. Try reloading the page.' : 'Loading the map…'}
                      </div>
                    )}
                    {corpus && (
                      <p id="map-description" className="sr-only">
                        {describe(state.stage, corpus)}
                      </p>
                    )}
                    {corpus && state.stage === 3 && (
                      // In-map labels are too small to read on phones; the legend keeps color from being the only cue. Hidden at
                      // stage 4, where the zoomed map fills the frame and each listed passage names its topic.
                      <ul aria-hidden className="absolute top-0 right-0 space-y-0.5 text-[11px] leading-[14px] text-muted lg:hidden">
                        {corpus.categories.map((c) => (
                          <li key={c.id} className="flex items-center justify-end gap-1.5">
                            {c.label}
                            <span className="size-1.5 rounded-full" style={{ background: `var(--cat-${c.id})` }} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </figure>
                  <aside className="hidden w-[200px] shrink-0 flex-col lg:flex xl:w-[280px]">
                    <p className="flex items-baseline gap-3 overflow-hidden pt-2 text-strong">
                      <AnimatePresence mode="wait" initial={false}>
                        <m.span
                          key={state.stage}
                          className="flex items-baseline gap-3"
                          initial={{ y: '100%', opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: '-100%', opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.2, 0.7, 0.3, 1] }}
                        >
                          <span className="font-display text-[40px] leading-none">{stageName}</span>
                          <span className="text-sm text-muted tabular-nums">{state.stage} of 4</span>
                        </m.span>
                      </AnimatePresence>
                    </p>
                    <div ref={navRef} className="relative flex-1">
                      <StageStepper variant="brackets" corpus={corpus} ys={bracketYs} />
                    </div>
                  </aside>
                </div>
              </div>
              <div>
                {/* The intro counts as stage 1, so jumping back to the top resets the map. */}
                <div data-stage-step data-stage={1} className="flex flex-col justify-center pt-12 pb-20 md:min-h-[calc(100vh-5.5rem)] md:py-16 lg:min-h-[calc(100vh-3rem)] lg:py-24">
                  <h1 className="rise font-display text-[52px] leading-[52px] tracking-[-0.015em] text-balance text-strong xl:text-[72px] xl:leading-[70px]">
                    How AI search finds the answer
                  </h1>
                  <p className="rise mt-7 text-[17px] leading-7 text-pretty" style={{ '--d': '120ms' } as CSSProperties}>
                    Every &ldquo;chat with the docs&rdquo; tool does the same four things before the AI writes a single word.
                    Scroll through all four on a knowledge base of 200 passages, then follow three real questions all the way to an answer.
                  </p>
                  <button
                    type="button"
                    onClick={() => document.getElementById('step-1')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                    className="rise group mt-10 flex items-center gap-3 self-start text-sm text-muted transition-colors hover:text-strong"
                    style={{ '--d': '240ms' } as CSSProperties}
                  >
                    <span aria-hidden className="scroll-cue relative h-8 w-px overflow-hidden bg-line" />
                    Scroll to begin
                  </button>
                </div>
                <ScrollSteps example={corpus && <Playground corpus={corpus} />} />
                <footer className="mt-16 space-y-3 border-t border-line pt-8 pb-24 text-[13px] leading-5 text-muted">
                  <p>
                    Orrery is made up, and the docs were written just for the explainer. The map also cheats a little: real
                    embedding models place passages by meaning, but here positions come from shared vocabulary.
                  </p>
                  <p className="text-ink">
                    Designed and built by <span className="font-medium text-strong">Marn</span>.
                  </p>
                  <Credits className="flex gap-5" />
                </footer>
              </div>
            </div>
          </main>
          <AnimatePresence>{corpus && layer && <LayerCard key="layer-card" layer={layer} corpus={corpus} onClose={closeLayer} />}</AnimatePresence>
          <p aria-live="polite" className="sr-only">
            {announcement}
          </p>
        </LazyMotion>
      </MotionConfig>
    </ExplainerContext.Provider>
  );
}

// TODO(Marn): replace the placeholder with your portfolio site.
const SITE_URL = 'https://example.com';
const GITHUB_URL = 'https://github.com/marnggo';

function Credits({ className }: { className?: string }) {
  const link = 'text-[13px] text-strong underline decoration-faint underline-offset-4 transition-[text-decoration-color,text-underline-offset] hover:decoration-accent hover:underline-offset-2';
  return (
    <nav aria-label="About the author" className={className}>
      <a href={GITHUB_URL} className={link}>
        GitHub
      </a>
      <a href={SITE_URL} className={link}>
        Website
      </a>
    </nav>
  );
}

/** Where each plane's center sits, in px from the top of the bracket column, so the brackets line up with it. */
function usePlaneCenters(mapRef: RefObject<HTMLElement | null>, navRef: RefObject<HTMLElement | null>) {
  const [ys, setYs] = useState<number[] | null>(null);
  useLayoutEffect(() => {
    const map = mapRef.current;
    const nav = navRef.current;
    if (!map || !nav) return;
    const update = () => {
      const m = map.getBoundingClientRect();
      const n = nav.getBoundingClientRect();
      if (!n.height) return setYs(null); // bracket column hidden below lg
      // The SVG uses preserveAspectRatio "meet": uniform scale, centered.
      const scale = Math.min(m.width / STACK.width, m.height / STACK.height);
      const top = m.top + (m.height - STACK.height * scale) / 2 - n.top;
      setYs([1, 2, 3, 4].map((p) => top + scale * planeCenterY(p)));
    };
    const ro = new ResizeObserver(update);
    ro.observe(map);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [mapRef, navRef]);
  return ys;
}
