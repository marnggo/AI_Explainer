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
    document.documentElement.setAttribute('data-theme', t);
    try {
      localStorage.setItem('theme', t);
    } catch {}
  };

  return (
    <div role="group" aria-label="Color theme" className="flex shrink-0 border border-line">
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
              'label flex h-7 items-center justify-center gap-1.5 px-2.5 transition-colors',
              on ? 'bg-strong text-canvas' : 'text-muted hover:text-strong',
            )}
          >
            <Icon aria-hidden className="size-3" />
            <span aria-hidden className="hidden sm:inline">
              {t === 'light' ? 'Light' : 'Dark'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
