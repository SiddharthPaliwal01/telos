import type { Goal, Profile, Qualification, ReservationCategory, StudyLanguage } from '@/types';

/** Everything the wizard collects. Number fields stay strings while typing. */
export type WizardState = {
  goal: Goal | null;
  /** Track ids in the order picked; the first is the main track. */
  trackIds: string[];
  targetDates: Record<string, string>;
  about: {
    name: string;
    dob: string;
    reservationCategory: ReservationCategory;
    pwbd: boolean;
    homeState: string;
    qualification: Qualification | '';
    degree: string;
    passingYear: string;
    finalYear: boolean;
    experienceYears: string;
    skills: string;
    locations: string;
    expectedSalary: string;
  };
  dailyMinutes: number;
  language: StudyLanguage;
};

export function initialWizardState(
  profile: Profile,
  chosen: { track_id: string; target_date: string | null }[],
): WizardState {
  return {
    goal: profile.goal,
    trackIds: chosen.map((c) => c.track_id),
    targetDates: Object.fromEntries(chosen.map((c) => [c.track_id, c.target_date ?? ''])),
    about: {
      name: profile.name ?? '',
      dob: profile.dob ?? '',
      reservationCategory: profile.reservation_category ?? 'General',
      pwbd: profile.pwbd ?? false,
      homeState: profile.home_state ?? '',
      qualification: profile.qualification ?? '',
      degree: profile.degree ?? '',
      passingYear: profile.passing_year ? String(profile.passing_year) : '',
      finalYear: profile.final_year ?? false,
      experienceYears: profile.experience_years != null ? String(profile.experience_years) : '',
      skills: (profile.skills ?? []).join(', '),
      locations: (profile.preferred_locations ?? []).join(', '),
      expectedSalary: profile.expected_salary ?? '',
    },
    dailyMinutes: profile.daily_minutes ?? 120,
    language: profile.language ?? 'en',
  };
}
