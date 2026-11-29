import { trackLabel } from '@/features/tracks/labels';
import type { Track } from '@/types';
import type { WizardState } from '../../types';

const GOAL_TEXT = {
  government: 'Government jobs',
  private: 'Private-sector jobs',
  both: 'Government and private jobs',
} as const;
const LANGUAGE_TEXT = { en: 'English', hi: 'Hindi', both: 'English + Hindi' } as const;

type Props = { state: WizardState; tracks: Track[]; showWork: boolean; error: string };

export function ReviewStep({ state, tracks, showWork, error }: Props) {
  const { about } = state;
  const trackSummary = tracks
    .map((track, index) => {
      const date = state.targetDates[track.id];
      return `${trackLabel(track)}${date ? ` (by ${date})` : ''}${index === 0 ? ' · main' : ''}`;
    })
    .join(', ');

  return (
    <>
      <h1>All set?</h1>
      <p className="sub">
        Here&apos;s what Career Hub will build around. You can change any of it later from Profile.
      </p>

      <dl className="kv mt-lg">
        <dt>Goal</dt>
        <dd>{GOAL_TEXT[state.goal ?? 'both']}</dd>
        <dt>Tracks</dt>
        <dd>{trackSummary}</dd>
        <dt>Education</dt>
        <dd>{[about.qualification, about.degree].filter(Boolean).join(' · ') || '—'}</dd>
        {showWork && (
          <>
            <dt>Experience</dt>
            <dd>
              {about.experienceYears !== '' ? `${about.experienceYears} years` : '—'}
              {about.skills ? ` · ${about.skills}` : ''}
            </dd>
          </>
        )}
        <dt>Routine</dt>
        <dd>
          {state.dailyMinutes} minutes a day · {LANGUAGE_TEXT[state.language]}
        </dd>
      </dl>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
