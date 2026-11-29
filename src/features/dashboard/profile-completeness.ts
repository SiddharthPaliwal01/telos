import type { Profile, UserTrack } from '@/types';

/** % of the profile fields that the user's tracks actually need. */
export function profileCompleteness(profile: Profile, tracks: UserTrack[]): number {
  const hasExam = tracks.some((t) => t.track.kind === 'exam');
  const hasRole = tracks.some((t) => t.track.kind === 'role');

  const checks = [
    Boolean(profile.name),
    Boolean(profile.qualification),
    Boolean(profile.daily_minutes),
    tracks.length > 0,
  ];
  if (hasExam) checks.push(Boolean(profile.dob), Boolean(profile.reservation_category));
  if (hasRole) {
    checks.push(
      profile.experience_years != null,
      profile.skills.length > 0,
      profile.preferred_locations.length > 0,
    );
  }
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
