/**
 * Date helpers. Dates are stored as `YYYY-MM-DD` strings, and "today" is
 * worked out in India time so results don't depend on where the server runs.
 * Safe to use in both server and client components.
 */

const INDIA_TIME_ZONE = 'Asia/Kolkata';
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Today's date in India, as `YYYY-MM-DD`. */
export function todayISO(): string {
  // The 'en-CA' locale formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: INDIA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** Milliseconds since 1970 for midnight UTC on the given date. */
function toUtcMs(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

/** Whole days from today until `iso`. Negative when the date has passed. */
export function daysUntil(iso: string, today: string = todayISO()): number {
  return Math.round((toUtcMs(iso) - toUtcMs(today)) / MS_PER_DAY);
}

/** `iso` plus `days` days, as `YYYY-MM-DD`. */
export function addDays(iso: string, days: number): string {
  return new Date(toUtcMs(iso) + days * MS_PER_DAY).toISOString().slice(0, 10);
}

/** A readable date like "25 Nov 2026". Pass `options` for other formats. */
export function formatDate(
  iso: string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
): string {
  return new Date(toUtcMs(iso)).toLocaleDateString('en-IN', { ...options, timeZone: 'UTC' });
}

/** Age in completed years on a given date. */
export function ageOn(dateOfBirth: string, onDate: string): number {
  const [birthYear, birthMonth, birthDay] = dateOfBirth.split('-').map(Number);
  const [year, month, day] = onDate.split('-').map(Number);
  const hadBirthday = month > birthMonth || (month === birthMonth && day >= birthDay);
  return year - birthYear - (hadBirthday ? 0 : 1);
}
