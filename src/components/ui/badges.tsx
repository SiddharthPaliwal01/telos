import { daysUntil, formatDate } from '@/lib/dates';
import type { Verdict } from '@/lib/eligibility';
import { statusTone } from '@/lib/status';

/** "Government" or "Private". */
export function SectorBadge({ government }: { government: boolean }) {
  return government ? (
    <span className="badge gov">Government</span>
  ) : (
    <span className="badge pvt">Private</span>
  );
}

/** An application status, coloured by how far along it is. */
export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge dot ${statusTone(status)}`}>{status}</span>;
}

/**
 * Countdown to a date: "Apply in 3 days", "Exam tomorrow", "passed".
 * Turns amber within 10 days and red (pulsing) within 3.
 */
export function DueBadge({ date, label }: { date: string | null | undefined; label?: string }) {
  if (!date) return null;
  const days = daysUntil(date);
  const prefix = label ? `${label} ` : '';

  if (days < 0) {
    return (
      <span className="badge due">
        {prefix}
        {formatDate(date, { day: 'numeric', month: 'short' })} · passed
      </span>
    );
  }
  const tone = days <= 3 ? 'bad dot urgent' : days <= 10 ? 'warn dot' : 'info';
  const when = days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
  return (
    <span className={`badge due ${tone}`}>
      {prefix}
      {when}
    </span>
  );
}

const VERDICT_STYLE = {
  eligible: ['good', 'Eligible'],
  not_eligible: ['bad', 'Not eligible'],
  unknown: ['warn', 'Check eligibility'],
} as const;

/** Eligibility verdict; hover shows the reasons. */
export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const [tone, label] = VERDICT_STYLE[verdict.state];
  return (
    <span className={`badge ${tone}`} title={verdict.reasons.join(' · ')}>
      {label}
    </span>
  );
}
