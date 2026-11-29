'use client';

import { useMemo, useState, useTransition } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { Category, Profile, Track } from '@/types';
import { saveOnboarding } from '../actions';
import { initialWizardState, type WizardState } from '../types';
import { AboutStep } from './steps/AboutStep';
import { DatesStep } from './steps/DatesStep';
import { GoalStep } from './steps/GoalStep';
import { ReviewStep } from './steps/ReviewStep';
import { RoutineStep } from './steps/RoutineStep';
import { TracksStep } from './steps/TracksStep';

const STEPS = ['Your goal', 'Tracks', 'Target dates', 'About you', 'Routine', 'Review'] as const;

type Props = {
  categories: Category[];
  tracks: Track[];
  profile: Profile;
  chosen: { track_id: string; target_date: string | null }[];
};

/** The 6-step setup every new user goes through. Re-opened from Profile to edit answers. */
export function OnboardingWizard({ categories, tracks, profile, chosen }: Props) {
  const [step, setStep] = useState(0);
  const [state, setState] = useState<WizardState>(() => initialWizardState(profile, chosen));
  const [error, setError] = useState('');
  const [saving, startSaving] = useTransition();

  const trackById = useMemo(() => new Map(tracks.map((t) => [t.id, t])), [tracks]);
  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const pickedTracks = state.trackIds
    .map((id) => trackById.get(id))
    .filter((t): t is Track => Boolean(t));

  const wantsGovernment = state.goal !== 'private';
  const wantsPrivate = state.goal !== 'government';
  const hasExamTrack = pickedTracks.some((t) => t.kind === 'exam');
  const hasRoleTrack = pickedTracks.some((t) => t.kind === 'role');

  const canContinue = [
    state.goal !== null,
    state.trackIds.length > 0,
    true,
    true,
    state.dailyMinutes > 0,
    true,
  ][step];
  const isLastStep = step === STEPS.length - 1;

  const update = (changes: Partial<WizardState>) =>
    setState((current) => ({ ...current, ...changes }));

  function toggleTrack(trackId: string) {
    const ids = state.trackIds;
    update({
      trackIds: ids.includes(trackId) ? ids.filter((id) => id !== trackId) : [...ids, trackId],
    });
  }

  function finish() {
    setError('');
    startSaving(async () => {
      // On success the action redirects to the dashboard, so only errors come back.
      const result = await saveOnboarding(state);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="card wizard">
      <div className="spread mb-sm">
        <p className="eyebrow m-0">
          Step {step + 1} of {STEPS.length} · {STEPS[step]}
        </p>
        {profile.onboarded_at && (
          <a className="small" href="/dashboard">
            Cancel
          </a>
        )}
      </div>

      <div className="wizard-progress" aria-hidden="true">
        {STEPS.map((name, index) => (
          <span key={name} className={index <= step ? 'done' : ''} />
        ))}
      </div>

      {/* `key` restarts the entrance animation on each step. */}
      <section className="wizard-step" key={step}>
        {step === 0 && <GoalStep goal={state.goal} onChange={(goal) => update({ goal })} />}
        {step === 1 && (
          <TracksStep
            goal={state.goal}
            categories={categories}
            tracks={tracks}
            picked={state.trackIds}
            onToggle={toggleTrack}
          />
        )}
        {step === 2 && (
          <DatesStep
            tracks={pickedTracks}
            categoryName={(id) => categoryById.get(id)?.name}
            dates={state.targetDates}
            onChange={(trackId, date) =>
              update({ targetDates: { ...state.targetDates, [trackId]: date } })
            }
          />
        )}
        {step === 3 && (
          <AboutStep
            about={state.about}
            askGovernmentDetails={hasExamTrack || wantsGovernment}
            askWorkDetails={hasRoleTrack || wantsPrivate}
            onChange={(key, value) => update({ about: { ...state.about, [key]: value } })}
          />
        )}
        {step === 4 && (
          <RoutineStep
            dailyMinutes={state.dailyMinutes}
            language={state.language}
            onMinutes={(dailyMinutes) => update({ dailyMinutes })}
            onLanguage={(language) => update({ language })}
          />
        )}
        {step === 5 && (
          <ReviewStep state={state} tracks={pickedTracks} showWork={wantsPrivate} error={error} />
        )}
      </section>

      <div className="wizard-nav">
        <button
          type="button"
          className="ghost"
          onClick={() => setStep(step - 1)}
          disabled={step === 0 || saving}
        >
          Back
        </button>
        {isLastStep ? (
          <button type="button" className="primary" onClick={finish} disabled={saving}>
            <Icon name="check" />
            {saving ? 'Saving…' : 'Finish setup'}
          </button>
        ) : (
          <button
            type="button"
            className="primary"
            onClick={() => setStep(step + 1)}
            disabled={!canContinue}
          >
            Continue
          </button>
        )}
      </div>
    </div>
  );
}
