import { formatDate } from '@/lib/dates';

/** Calendar-style chip: big day number over a short month. */
export function DateChip({ date }: { date: string }) {
  return (
    <span className="date-chip">
      <b>{Number(date.slice(8))}</b>
      <small>{formatDate(date, { month: 'short' })}</small>
    </span>
  );
}
