import { STATUSES } from '@/lib/status';
import type { Application, ApplicationKind } from '@/types';

/** What the add/edit form holds. Everything is a string, like the form fields themselves. */
export type ApplicationDraft = {
  id?: string;
  kind: ApplicationKind;
  status: string;
  title: string;
  org: string;
  link: string;
  location: string;
  trackId: string;
  applyBy: string;
  examOrInterviewOn: string;
  appliedOn: string;
  salary: string;
  vacancies: string;
  fee: string;
  /** One "YYYY-MM-DD label" per line. */
  events: string;
  notes: string;
};

export function emptyDraft(kind: ApplicationKind = 'government'): ApplicationDraft {
  return {
    kind,
    status: STATUSES[kind][0],
    title: '',
    org: '',
    link: '',
    location: '',
    trackId: '',
    applyBy: '',
    examOrInterviewOn: '',
    appliedOn: '',
    salary: '',
    vacancies: '',
    fee: '',
    events: '',
    notes: '',
  };
}

export function draftFrom(app: Application): ApplicationDraft {
  return {
    id: app.id,
    kind: app.kind,
    status: app.status,
    title: app.title,
    org: app.org ?? '',
    link: app.link ?? '',
    location: app.location ?? '',
    trackId: app.track_id ?? '',
    applyBy: app.apply_by ?? '',
    examOrInterviewOn: app.exam_or_interview_on ?? '',
    appliedOn: app.applied_on ?? '',
    salary: app.details?.salary ?? '',
    vacancies: app.details?.vacancies ?? '',
    fee: app.details?.fee ?? '',
    events: (app.events ?? []).map((event) => `${event.date} ${event.label}`).join('\n'),
    notes: app.notes ?? '',
  };
}
