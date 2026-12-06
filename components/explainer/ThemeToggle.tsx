'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/cn';

type Theme = 'light' | 'dark';

const subscribe = (onChange: () => void) => {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => mo.disconnect();
};
const read = () => document.documentElement.dataset.theme ?? null;

/** Light/dark switch. The theme itself is applied before paint by the script in layout.tsx. */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => null);

  const choose = (t: Theme) => {
    const root = document.documentElement;
    if (root.dataset.theme === t) return;
    // Colors crossfade instead of snapping; the class comes off once the fade is done.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('theme-fade');
      setTimeout(() => root.classList.remove('theme-fade'), 400);
    }
    root.setAttribute('data-theme', t);
    try {
      localStorage.setItem('theme', t);
    } catch {}
  };

  return (
    <div role="group" aria-label="Color theme" className="relative grid shrink-0 grid-cols-2 border border-line">
      {theme && (
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 w-1/2 bg-strong transition-transform duration-300 ease-[cubic-bezier(.3,1.4,.5,1)]"
          style={{ transform: theme === 'dark' ? 'translateX(100%)' : 'none' }}
        />
      )}
      {(['light', 'dark'] as const).map((t) => {
        const on = theme === t;
        const Icon = t === 'light' ? Sun : Moon;
        return (
          <button
            key={t}
            type="button"
            aria-pressed={on}
            aria-label={`${t === 'light' ? 'Light' : 'Dark'} theme`}
            onClick={() => choose(t)}
            className={cn(
              'label relative flex h-7 items-center justify-center gap-1.5 px-2.5 transition-colors duration-300',
              on ? 'text-canvas' : 'text-muted hover:text-strong',
            )}
          >
            <Icon aria-hidden className={cn('size-3 transition-transform duration-500', on && 'rotate-[360deg]')} />
            <span aria-hidden className="hidden sm:inline">
              {t === 'light' ? 'Light' : 'Dark'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
