'use client';

import { useEffect, type MouseEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { THEME_STORAGE_KEY } from './theme-script';

type Theme = 'light' | 'dark';

/** The theme in use: the saved choice, otherwise the system setting. */
function currentTheme(): Theme {
  const saved = document.documentElement.dataset.theme;
  if (saved === 'light' || saved === 'dark') return saved;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** CSS reads `data-theme-now` to swap the sun/moon icon and hero art. */
function syncThemeAttribute() {
  document.documentElement.dataset.themeNow = currentTheme();
}

/** Day/night switch. The new theme spreads out in a circle from the button. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  useEffect(() => {
    syncThemeAttribute();
    const systemTheme = matchMedia('(prefers-color-scheme: dark)');
    systemTheme.addEventListener('change', syncThemeAttribute);
    return () => systemTheme.removeEventListener('change', syncThemeAttribute);
  }, []);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Private browsing: the theme just won't be remembered.
      }
      syncThemeAttribute();
    };

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduceMotion) return apply();

    // Circle reveal centred on the click (or the button, for keyboard users).
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement;

    root.classList.add('theme-vt');
    const transition = document.startViewTransition(apply);
    transition.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 700,
            easing: 'cubic-bezier(.22, 1, .36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      )
      .catch(() => {});
    transition.finished.finally(() => root.classList.remove('theme-vt'));
  }

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={toggle}
      aria-label="Switch between day and night theme"
    >
      <Icon name="moon" className="moon" />
      <Icon name="sun" className="sun" />
    </button>
  );
}
