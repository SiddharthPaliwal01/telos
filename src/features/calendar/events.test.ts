import { describe, expect, it } from 'vitest';
import type { Application, Opportunity, UserTrack } from '@/types';
import { buildCalendar, groupByMonth } from './events';

const app = (overrides: Partial<Application>) =>
  ({
    id: 'a',
    kind: 'government',
    title: 'SSC CHSL',
    org: 'SSC',
    status: 'Interested',
    events: [],
    ...overrides,
  }) as Application;

const track = {
  track_id: 't1',
  target_date: '2026-12-15',
  track: {
    name: 'SSC CGL',
    short_name: 'SSC CGL',
    kind: 'exam',
    category: { sector: 'government' },
  },
} as unknown as UserTrack;

const opening = (overrides: Partial<Opportunity>) =>
  ({
    id: 'o1',
    kind: 'notification',
    title: 'SSC Steno',
    org: 'SSC',
    track_ids: ['t1'],
    dates: { apply_by: '2026-12-08' },
    ...overrides,
  }) as Opportunity;

describe('buildCalendar', () => {
  it('collects deadlines, target dates and untracked openings in date order', () => {
    const events = buildCalendar([app({ apply_by: '2026-12-01' })], [track], [opening({})]);
    expect(events.map((e) => [e.date, e.source])).toEqual([
      ['2026-12-01', 'application'],
      ['2026-12-08', 'opening'],
      ['2026-12-15', 'target'],
    ]);
  });

  it('drops the deadline once applied, and skips closed applications', () => {
    const events = buildCalendar(
      [
        app({ status: 'Applied', apply_by: '2026-12-01' }),
        app({ status: 'Selected', exam_or_interview_on: '2026-12-02' }),
      ],
      [],
      [],
    );
    expect(events).toEqual([]);
  });

  it('hides openings that are already tracked or not on your tracks', () => {
    const tracked = buildCalendar([app({ opportunity_id: 'o1' })], [track], [opening({})]);
    expect(tracked.some((e) => e.source === 'opening')).toBe(false);
    const otherTrack = buildCalendar([], [track], [opening({ track_ids: ['t9'] })]);
    expect(otherTrack.some((e) => e.source === 'opening')).toBe(false);
  });

  it('groups by month', () => {
    const events = buildCalendar([], [track], [opening({})]);
    expect(groupByMonth(events).map(([month, list]) => [month, list.length])).toEqual([
      ['2026-12', 2],
    ]);
  });
});
