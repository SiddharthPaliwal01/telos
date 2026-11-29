import { describe, expect, it } from 'vitest';
import { addDays, ageOn, daysUntil, formatDate } from './dates';

describe('daysUntil', () => {
  it('counts whole days between two dates', () => {
    expect(daysUntil('2026-12-01', '2026-11-29')).toBe(2);
    expect(daysUntil('2026-11-29', '2026-11-29')).toBe(0);
    expect(daysUntil('2026-11-28', '2026-11-29')).toBe(-1);
  });

  it('works across months and leap years', () => {
    expect(daysUntil('2028-03-01', '2028-02-28')).toBe(2); // 2028 is a leap year
  });
});

describe('addDays', () => {
  it('moves forward and backward across month ends', () => {
    expect(addDays('2026-11-29', 3)).toBe('2026-12-02');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });
});

describe('ageOn', () => {
  it('only counts a year once the birthday has passed', () => {
    expect(ageOn('2000-06-15', '2026-06-14')).toBe(25);
    expect(ageOn('2000-06-15', '2026-06-15')).toBe(26);
  });
});

describe('formatDate', () => {
  it('formats in Indian English', () => {
    expect(formatDate('2026-11-25')).toBe('25 Nov 2026');
  });
});
