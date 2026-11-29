import { todayISO } from '@/lib/dates';
import { STATUSES, isValidStatus, notAppliedYet } from '@/lib/status';
import { httpUrl, isoDate, optionalText, parseEventLines, text } from '@/lib/validation';
import type { ApplicationDraft } from './draft';

/** Turns an untrusted form draft into a clean `applications` row (without id/user). */
export function toApplicationRow(draft: ApplicationDraft) {
  const kind = draft.kind === 'government' ? 'government' : 'private';
  const status = isValidStatus(kind, draft.status) ? draft.status : STATUSES[kind][0];
  const details = {
    salary: text(draft.salary, 60),
    vacancies: text(draft.vacancies, 40),
    fee: text(draft.fee, 40),
  };

  return {
    kind,
    status,
    title: text(draft.title, 160),
    org: optionalText(draft.org, 120),
    link: httpUrl(draft.link),
    location: optionalText(draft.location, 80),
    track_id: optionalText(draft.trackId, 40),
    apply_by: isoDate(draft.applyBy),
    exam_or_interview_on: isoDate(draft.examOrInterviewOn),
    // Once you've applied, remember when (today, unless you gave a date).
    applied_on: isoDate(draft.appliedOn) ?? (notAppliedYet(status) ? null : todayISO()),
    events: parseEventLines(draft.events),
    details: Object.fromEntries(Object.entries(details).filter(([, value]) => value)),
    notes: optionalText(draft.notes, 2000),
  };
}
