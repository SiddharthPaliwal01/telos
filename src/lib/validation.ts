/**
 * Cleaning helpers for Server Actions.
 * Anything that arrives from the browser is untrusted: these turn it into a
 * safe value of the right type, or `null` / `''` when it isn't valid.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Trimmed text, cut to `maxLength`. Non-strings become ''. */
export function text(value: unknown, maxLength = 200): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

/** Like `text`, but empty becomes `null` (for optional database columns). */
export function optionalText(value: unknown, maxLength = 200): string | null {
  return text(value, maxLength) || null;
}

/** A `YYYY-MM-DD` date, or `null`. */
export function isoDate(value: unknown): string | null {
  return typeof value === 'string' && ISO_DATE.test(value) ? value : null;
}

/** A number between `min` and `max` (inclusive), or `null`. Empty strings are `null`. */
export function numberInRange(value: unknown, min: number, max: number): number | null {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

/** An http(s) URL, normalised, or `null`. Blocks `javascript:` and other schemes. */
export function httpUrl(value: unknown): string | null {
  try {
    const url = new URL(String(value));
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

/** A list of short, non-empty strings. */
export function textList(value: unknown, { maxItems = 40, maxLength = 60 } = {}): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => text(item, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

/**
 * A path on this site to send the user to after signing in, like "/prepare?track=ssc-cgl".
 * Anything that could lead to another website becomes `fallback`. Browsers read "//evil.com"
 * and "/\evil.com" as other sites, so both are refused.
 */
export function localPath(value: unknown, fallback = '/dashboard'): string {
  return typeof value === 'string' &&
    value.startsWith('/') &&
    !value.startsWith('//') &&
    !value.includes('\\')
    ? value
    : fallback;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A database id (UUID), lower-cased, or `null`. Check ids from URLs before querying with them. */
export function uuid(value: unknown): string | null {
  return typeof value === 'string' && UUID.test(value) ? value.toLowerCase() : null;
}

/** `value` if it's one of `allowed`, otherwise `null`. */
export function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return allowed.includes(value as T) ? (value as T) : null;
}

/** Splits "a, b, c" into ['a', 'b', 'c']. */
export function splitComma(value: string): string[] {
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Parses lines like "2026-12-20 Admit card" into dated events. Bad lines are skipped. */
export function parseEventLines(value: unknown, maxEvents = 20): { date: string; label: string }[] {
  return String(value ?? '')
    .split('\n')
    .map((line) => line.trim().match(/^(\d{4}-\d{2}-\d{2})\s*(.*)$/))
    .filter((match): match is RegExpMatchArray => match !== null)
    .slice(0, maxEvents)
    .map(([, date, label]) => ({ date, label: text(label, 80) || 'Event' }));
}
