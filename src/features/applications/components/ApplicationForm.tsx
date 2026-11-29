'use client';

import { STATUSES } from '@/lib/status';
import type { ApplicationKind } from '@/types';
import type { ApplicationDraft } from '../draft';

type Props = {
  draft: ApplicationDraft;
  tracks: { id: string; label: string }[];
  onChange: (draft: ApplicationDraft) => void;
};

/** The fields of the add/edit application dialog. */
export function ApplicationForm({ draft, tracks, onChange }: Props) {
  const set = <K extends keyof ApplicationDraft>(key: K, value: ApplicationDraft[K]) =>
    onChange({ ...draft, [key]: value });
  const isGovernment = draft.kind === 'government';

  function changeKind(kind: ApplicationKind) {
    onChange({ ...draft, kind, status: STATUSES[kind][0] });
  }

  return (
    <div className="form-grid">
      <label className="field">
        Type
        <select value={draft.kind} onChange={(e) => changeKind(e.target.value as ApplicationKind)}>
          <option value="government">Government exam / job</option>
          <option value="private">Private job</option>
        </select>
      </label>
      <label className="field">
        Status
        <select value={draft.status} onChange={(e) => set('status', e.target.value)}>
          {STATUSES[draft.kind].map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>
      <label className="field wide">
        Title *
        <input
          value={draft.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. SSC CHSL 2027, or Data Analyst"
          autoFocus
        />
      </label>
      <label className="field">
        Organisation / company
        <input value={draft.org} onChange={(e) => set('org', e.target.value)} />
      </label>
      <label className="field">
        Track
        <select value={draft.trackId} onChange={(e) => set('trackId', e.target.value)}>
          <option value="">—</option>
          {tracks.map((track) => (
            <option key={track.id} value={track.id}>
              {track.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field wide">
        Link
        <input
          type="url"
          value={draft.link}
          onChange={(e) => set('link', e.target.value)}
          placeholder="https://"
        />
      </label>

      <div className="form-section">Dates</div>
      <label className="field">
        Last date to apply
        <input type="date" value={draft.applyBy} onChange={(e) => set('applyBy', e.target.value)} />
      </label>
      <label className="field">
        {isGovernment ? 'Exam date' : 'Interview date'}
        <input
          type="date"
          value={draft.examOrInterviewOn}
          onChange={(e) => set('examOrInterviewOn', e.target.value)}
        />
      </label>
      <label className="field">
        Applied on
        <input
          type="date"
          value={draft.appliedOn}
          onChange={(e) => set('appliedOn', e.target.value)}
        />
      </label>
      <label className="field wide">
        <span>
          Other dates, one per line as <code>YYYY-MM-DD label</code>
        </span>
        <textarea
          rows={2}
          value={draft.events}
          onChange={(e) => set('events', e.target.value)}
          placeholder="2026-12-20 Admit card"
        />
      </label>

      <div className="form-section">Details</div>
      <label className="field">
        Location
        <input value={draft.location} onChange={(e) => set('location', e.target.value)} />
      </label>
      <label className="field">
        Salary / pay level
        <input value={draft.salary} onChange={(e) => set('salary', e.target.value)} />
      </label>
      {isGovernment && (
        <>
          <label className="field">
            Vacancies
            <input value={draft.vacancies} onChange={(e) => set('vacancies', e.target.value)} />
          </label>
          <label className="field">
            Fee
            <input value={draft.fee} onChange={(e) => set('fee', e.target.value)} />
          </label>
        </>
      )}
      <label className="field wide">
        Notes
        <textarea
          value={draft.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Documents needed, recruiter name…"
        />
      </label>
    </div>
  );
}
