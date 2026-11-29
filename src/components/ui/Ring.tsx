import type { CSSProperties } from 'react';

type Props = { value: number; label: string; sub?: string };

/** Circular progress ring. `value` is 0–1. */
export function Ring({ value, label, sub }: Props) {
  const progress = Math.max(0, Math.min(1, value || 0));
  return (
    <div className="ring" style={{ '--p': progress } as CSSProperties}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="track" cx="50" cy="50" r="42" />
        <circle className="fill" cx="50" cy="50" r="42" />
      </svg>
      <div className="ring-label">
        <b>{label}</b>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}
