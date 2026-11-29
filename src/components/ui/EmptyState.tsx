import type { ReactNode } from 'react';

type Props = { title: string; children?: ReactNode; action?: ReactNode };

/** Friendly placeholder (with a steaming cup) for lists that have nothing yet. */
export function EmptyState({ title, children, action }: Props) {
  return (
    <div className="empty">
      <CoffeeCup />
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

function CoffeeCup() {
  return (
    <svg
      className="empty-art"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path className="steam s1" d="M26 8c-3 4 3 6 0 10" />
      <path className="steam s2" d="M35 6c-3 4 3 6 0 10" />
      <path className="cup-body" d="M13 24h33v11a15 15 0 0 1-15 15h-3A15 15 0 0 1 13 35z" />
      <path d="M46 28h3.5a6.5 6.5 0 0 1 0 13H45" />
      <path d="M9 56h42" />
    </svg>
  );
}
