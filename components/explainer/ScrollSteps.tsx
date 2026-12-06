'use client';

import { useEffect, type ReactNode } from 'react';
import type { Stage } from '@/lib/describe';
import { useExplainer } from '@/lib/state';

const STEPS: { n: Stage; title: string; body: ReactNode }[] = [
  {
    n: 1,
    title: 'First, the documents get chopped up',
    body: (
      <>
        <p>
          An AI can’t search a pile of documents as-is. Every document gets split into short passages first. Here, 25
          help articles for Orrery (a made-up AI platform) turn into 200 passages, roughly 40 to 75 words apiece.
        </p>
        <p>
          Why chop at all? Search hands back passages, not whole documents. Small pieces mean the AI gets the single
          paragraph with the answer, not a long page with the answer buried somewhere in the middle.
        </p>
      </>
    ),
  },
  {
    n: 2,
    title: 'Each passage turns into a point in “meaning space”',
    body: (
      <>
        <p>
          An embedding model reads every passage and spits out a long list of numbers. Passages that mean similar things
          get similar numbers, even with zero words in common. A passage about a “traffic spike” and a passage about a
          “burst of requests”? Right next to each other.
        </p>
        <p>
          Plot the numbers and every passage becomes a dot. Real lists run to hundreds of dimensions; the map squashes
          hundreds down to two, so take distances with a grain of salt.
        </p>
      </>
    ),
  },
  {
    n: 3,
    title: 'Similar meanings end up as neighbors',
    body: (
      <>
        <p>
          Now color each dot by the topic of the document behind the passage. The model never saw a single topic label.
          The groups show up anyway, purely from meaning.
        </p>
        <p>
          Watch for strays. A pricing passage about paying per GPU-second sits over by deployment, because deployment is
          what the passage actually talks about. The overlaps are where search gets interesting.
        </p>
      </>
    ),
  },
  {
    n: 4,
    title: 'The question lands on the same map',
    body: (
      <>
        <p>
          A question runs through the same embedding model and lands next to the passages closest in meaning. The five
          nearest get pulled and handed to the AI, and the answer cites only those five passages. Pick a question and
          watch.
        </p>
        <p>
          The catch: if the passage with the answer doesn’t make the top five, the AI never sees the passage at all.
          Most AI search mistakes start right there. Worth asking any vendor about.
        </p>
      </>
    ),
  },
];

export function ScrollSteps({ example }: { example?: ReactNode }) {
  const { dispatch } = useExplainer();

  useEffect(() => {
    // A step becomes current when it crosses the middle of the viewport.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) dispatch({ type: 'stage', stage: Number((e.target as HTMLElement).dataset.stage) as Stage });
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    document.querySelectorAll('[data-stage-step]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [dispatch]);

  return (
    <div>
      {STEPS.map((s) => (
        <section
          key={s.n}
          id={`step-${s.n}`}
          data-stage-step
          data-stage={s.n}
          aria-labelledby={`step-${s.n}-title`}
          className="flex min-h-[80vh] scroll-mt-24 flex-col justify-center py-16 lg:min-h-[calc(100vh-3rem)]"
        >
          <h2 id={`step-${s.n}-title`} className="font-display text-[32px] leading-[36px] tracking-[-0.01em] text-balance text-strong">
            {s.title}
          </h2>
          <div className="mt-5 space-y-3.5 text-base leading-[26px] text-pretty">{s.body}</div>
          {s.n === 4 && example}
        </section>
      ))}
    </div>
  );
}
