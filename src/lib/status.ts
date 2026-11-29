import type { ApplicationKind } from '@/types';

/** The statuses an application moves through, in order. */
export const STATUSES = {
  government: [
    'Interested',
    'Applied',
    'Admit Card',
    'Exam Done',
    'Selected',
    'Not Selected',
    'Skipped',
  ],
  private: ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn'],
} as const satisfies Record<ApplicationKind, readonly string[]>;

const CLOSED = new Set(['Selected', 'Not Selected', 'Skipped', 'Offer', 'Rejected', 'Withdrawn']);
const NOT_APPLIED_YET = new Set(['Interested', 'Saved']);

/** Finished one way or another: no more dates to chase. */
export const isClosed = (status: string) => CLOSED.has(status);

/** Still deciding: the application deadline is what matters. */
export const notAppliedYet = (status: string) => NOT_APPLIED_YET.has(status);

export const isValidStatus = (kind: ApplicationKind, status: string) =>
  (STATUSES[kind] as readonly string[]).includes(status);

/** Colour of a status badge (matches `.badge.<tone>` in the CSS). */
export function statusTone(status: string): 'good' | 'bad' | 'warn' | 'info' | '' {
  if (status === 'Selected' || status === 'Offer') return 'good';
  if (status === 'Not Selected' || status === 'Rejected') return 'bad';
  if (['Interview', 'Assessment', 'Admit Card', 'Exam Done'].includes(status)) return 'warn';
  if (status === 'Applied') return 'info';
  return '';
}
