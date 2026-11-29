'use client';

import type { PatternStage } from '@/types';
import type { MockDraft } from '../types';

export type TrackOption = { id: string; label: string; stages: PatternStage[] };

/** Fills the section rows from a track's exam pattern. */
export function sectionsFor(tracks: TrackOption[], trackId: string, stageName?: string) {
  const stages = tracks.find((t) => t.id === trackId)?.stages ?? [];
  const stage = stages.find((s) => s.name === stageName) ?? stages[0];
  return {
    stage: stage?.name ?? '',
    sections: (stage?.sections ?? []).map((s) => ({
      name: s.name,
      score: '',
      max: s.marks,
      qualifying: s.qualifying,
    })),
  };
}

type Props = { draft: MockDraft; tracks: TrackOption[]; onChange: (draft: MockDraft) => void };

/** Fields of the "Log a mock" dialog. Sections come from the exam's real pattern. */
export function MockForm({ draft, tracks, onChange }: Props) {
  const set = <K extends keyof MockDraft>(key: K, value: MockDraft[K]) =>
    onChange({ ...draft, [key]: value });
  const stages = tracks.find((t) => t.id === draft.trackId)?.stages ?? [];

  const setScore = (index: number, score: string) =>
    set(
      'sections',
      draft.sections.map((section, i) => (i === index ? { ...section, score } : section)),
    );

  return (
    <div className="form-grid">
      <label className="field">
        Date
        <input type="date" value={draft.takenOn} onChange={(e) => set('takenOn', e.target.value)} />
      </label>
      <label className="field">
        Mock name
        <input
          value={draft.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="Full Mock 12"
          autoFocus
        />
      </label>
      <label className="field">
        Platform
        <input
          value={draft.platform}
          onChange={(e) => set('platform', e.target.value)}
          placeholder="Testbook, Oliveboard…"
        />
      </label>
      <label className="field">
        Track
        <select
          value={draft.trackId}
          onChange={(e) =>
            onChange({ ...draft, trackId: e.target.value, ...sectionsFor(tracks, e.target.value) })
          }
        >
          {tracks.map((track) => (
            <option key={track.id} value={track.id}>
              {track.label}
            </option>
          ))}
          <option value="">Other</option>
        </select>
      </label>
      {stages.length > 0 && (
        <label className="field">
          Stage
          <select
            value={draft.stage}
            onChange={(e) =>
              onChange({ ...draft, ...sectionsFor(tracks, draft.trackId, e.target.value) })
            }
          >
            {stages.map((stage) => (
              <option key={stage.name}>{stage.name}</option>
            ))}
          </select>
        </label>
      )}

      <div className="form-section">Scores, after negative marking (blank if skipped)</div>
      {draft.sections.length > 0 ? (
        draft.sections.map((section, index) => (
          <label key={section.name} className="field">
            <span>
              {section.name}{' '}
              <span className="muted normal-weight">
                / {section.max}
                {section.qualifying ? ' · qualifying' : ''}
              </span>
            </span>
            <input
              type="number"
              step="0.25"
              inputMode="decimal"
              value={section.score}
              onChange={(e) => setScore(index, e.target.value)}
            />
          </label>
        ))
      ) : (
        <>
          <label className="field">
            Total score
            <input
              type="number"
              step="0.25"
              value={draft.total}
              onChange={(e) => set('total', e.target.value)}
            />
          </label>
          <label className="field">
            Out of
            <input
              type="number"
              value={draft.maxTotal}
              onChange={(e) => set('maxTotal', e.target.value)}
            />
          </label>
        </>
      )}

      <div className="form-section">Analysis</div>
      <label className="field">
        Percentile
        <input
          type="number"
          step="0.01"
          min={0}
          max={100}
          value={draft.percentile}
          onChange={(e) => set('percentile', e.target.value)}
        />
      </label>
      <label className="field wide">
        Weak areas noticed
        <input
          value={draft.weakAreas}
          onChange={(e) => set('weakAreas', e.target.value)}
          placeholder="Geometry, Idioms"
        />
      </label>
    </div>
  );
}
