import type { CSSProperties } from 'react';

/**
 * Staggered fade-in. Spread onto an element: `<section {...reveal(2, 'card')}>`.
 * `index` sets the delay; pass the element's other classes as `className`.
 */
export function reveal(index: number, className = ''): { className: string; style: CSSProperties } {
  return {
    className: `${className} reveal`.trim(),
    style: { '--i': Math.min(index, 14) } as CSSProperties,
  };
}
