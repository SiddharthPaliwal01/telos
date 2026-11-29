import { isClosed, notAppliedYet } from '@/lib/status';
import type { Application, Opportunity, UserTrack } from '@/types';

/** One row on the calendar. */
export type CalendarEvent = {
  date: string;
  label: string;
  title: string;
  detail: string;
  sector: 'gov' | 'pvt';
  source: 'application' | 'target' | 'opening';
};

/**
 * Gathers every date that matters into one sorted list:
 * application deadlines/exams/interviews, the user's target dates, and
 * deadlines of openings on their tracks they haven't tracked yet.
 */
export function buildCalendar(
  applications: Application[],
  tracks: UserTrack[],
  openings: Opportunity[],
): CalendarEvent[] {
  const events: CalendarEvent[] = [];

  for (const app of applications) {
    if (isClosed(app.status)) continue;
    const sector = app.kind === 'government' ? 'gov' : 'pvt';
    const detail = [app.org, app.status].filter(Boolean).join(' · ');
    const add = (date: string, label: string) =>
      events.push({ date, label, title: app.title, detail, sector, source: 'application' });

    // The deadline stops mattering once you've applied.
    if (app.apply_by && notAppliedYet(app.status)) add(app.apply_by, 'Last date to apply');
    if (app.exam_or_interview_on)
      add(app.exam_or_interview_on, app.kind === 'government' ? 'Exam' : 'Interview');
    for (const event of app.events ?? []) add(event.date, event.label);
  }

  for (const { track, target_date } of tracks) {
    if (!target_date) continue;
    events.push({
      date: target_date,
      label: track.kind === 'exam' ? 'Your target exam date' : 'Your target hiring date',
      title: track.short_name ?? track.name,
      detail: 'From onboarding',
      sector: track.category.sector === 'government' ? 'gov' : 'pvt',
      source: 'target',
    });
  }

  const myTrackIds = new Set(tracks.map((t) => t.track_id));
  const trackedOpenings = new Set(applications.map((app) => app.opportunity_id));
  for (const opening of openings) {
    const deadline = opening.dates?.apply_by;
    if (!deadline || trackedOpenings.has(opening.id)) continue;
    if (!opening.track_ids.some((id) => myTrackIds.has(id))) continue;
    events.push({
      date: deadline,
      label: 'Last date to apply (not tracked yet)',
      title: opening.title,
      detail: opening.org ?? '',
      sector: opening.kind === 'notification' ? 'gov' : 'pvt',
      source: 'opening',
    });
  }

  return events.sort((a, b) => a.date.localeCompare(b.date));
}

/** Groups sorted events by month ("2026-12" → events). */
export function groupByMonth(events: CalendarEvent[]): [string, CalendarEvent[]][] {
  const months = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const month = event.date.slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), event]);
  }
  return [...months];
}
