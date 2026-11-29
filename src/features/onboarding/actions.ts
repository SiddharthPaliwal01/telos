'use server';

import { redirect } from 'next/navigation';
import { NOT_SIGNED_IN, getSession } from '@/lib/auth';
import {
  isoDate,
  numberInRange,
  oneOf,
  optionalText,
  splitComma,
  textList,
} from '@/lib/validation';
import { QUALIFICATIONS, RESERVATION_CATEGORIES, type ActionResult } from '@/types';
import type { WizardState } from './types';

/** Saves the profile and chosen tracks, then opens the dashboard. */
export async function saveOnboarding(state: WizardState): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;
  const { supabase, userId } = session;

  // Keep only track ids that really exist in the catalogue.
  const wantedIds = [...new Set(state.trackIds)].slice(0, 20);
  if (wantedIds.length === 0) return { error: 'Pick at least one track.' };
  const { data: found, error: lookupError } = await supabase
    .from('tracks')
    .select('id')
    .in('id', wantedIds);
  if (lookupError) return { error: lookupError.message };
  const existing = new Set((found ?? []).map((t) => t.id));
  const trackIds = wantedIds.filter((id) => existing.has(id));
  if (trackIds.length === 0) return { error: 'Those tracks are no longer available. Pick again.' };

  const about = state.about;
  const { error: profileError } = await supabase.from('profiles').upsert({
    id: userId,
    goal: oneOf(state.goal, ['government', 'private', 'both'] as const) ?? 'both',
    name: optionalText(about.name, 80),
    dob: isoDate(about.dob),
    reservation_category: oneOf(about.reservationCategory, RESERVATION_CATEGORIES),
    pwbd: Boolean(about.pwbd),
    home_state: optionalText(about.homeState, 60),
    qualification: oneOf(about.qualification, QUALIFICATIONS),
    degree: optionalText(about.degree, 80),
    passing_year: numberInRange(about.passingYear, 1970, 2040),
    final_year: Boolean(about.finalYear),
    experience_years: numberInRange(about.experienceYears, 0, 50),
    skills: textList(splitComma(about.skills)),
    preferred_locations: textList(splitComma(about.locations)),
    expected_salary: optionalText(about.expectedSalary, 40),
    language: oneOf(state.language, ['en', 'hi', 'both'] as const) ?? 'en',
    daily_minutes: numberInRange(state.dailyMinutes, 10, 720) ?? 60,
    onboarded_at: new Date().toISOString(),
  });
  if (profileError) return { error: profileError.message };

  // Replace the user's tracks: remove ones they unpicked, upsert the rest in order.
  const { error: removeError } = await supabase
    .from('user_tracks')
    .delete()
    .eq('user_id', userId)
    .not('track_id', 'in', `(${trackIds.join(',')})`);
  if (removeError) return { error: removeError.message };

  const { error: saveError } = await supabase.from('user_tracks').upsert(
    trackIds.map((trackId, index) => ({
      user_id: userId,
      track_id: trackId,
      priority: index + 1,
      target_date: isoDate(state.targetDates[trackId]),
    })),
  );
  if (saveError) return { error: saveError.message };

  redirect('/dashboard');
}
