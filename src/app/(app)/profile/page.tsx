import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { PageHead } from '@/components/ui/PageHead';
import { Skeleton } from '@/components/ui/Skeleton';
import { reveal } from '@/components/ui/reveal';
import { getOnboardedProfile } from '@/features/profile/queries';
import { trackLabel } from '@/features/tracks/labels';
import { getMyTracks } from '@/features/tracks/queries';
import { formatDate } from '@/lib/dates';

export const metadata: Metadata = { title: 'Profile & tracks' };

const GOAL_TEXT = {
  government: 'Government jobs',
  private: 'Private-sector jobs',
  both: 'Government + private',
};
const LANGUAGE_TEXT = { en: 'English', hi: 'Hindi', both: 'English + Hindi' };

/** "—" for empty values, lists joined with commas. */
const show = (value: string | number | string[] | null | undefined) => {
  if (Array.isArray(value)) return value.length ? value.join(', ') : '—';
  return value === null || value === undefined || value === '' ? '—' : String(value);
};

export default function ProfilePage() {
  return (
    <>
      <PageHead
        eyebrow="You"
        title="Profile & tracks"
        description="Your answers from onboarding. Change them any time and the whole app follows."
        actions={
          <Link className="btn primary" href="/onboarding">
            <Icon name="edit" /> Edit answers
          </Link>
        }
      />
      <Suspense fallback={<Skeleton lines={6} />}>
        <ProfileDetails />
      </Suspense>
    </>
  );
}

async function ProfileDetails() {
  const [profile, myTracks] = await Promise.all([getOnboardedProfile(), getMyTracks()]);
  const education = [profile.qualification, profile.degree, profile.passing_year]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="grid cols-2">
      <section {...reveal(1, 'card')}>
        <div className="profile-head">
          <Avatar text={profile.name || profile.email || 'You'} />
          <div>
            <h2 className="m-0">{profile.name || 'Your profile'}</h2>
            <div className="small muted">{profile.email}</div>
          </div>
        </div>
        <dl className="kv">
          <dt>Goal</dt>
          <dd>{GOAL_TEXT[profile.goal ?? 'both']}</dd>
          <dt>Date of birth</dt>
          <dd>{profile.dob ? formatDate(profile.dob) : '—'}</dd>
          <dt>Category</dt>
          <dd>
            {show(profile.reservation_category)}
            {profile.pwbd && ' · PwBD'}
          </dd>
          <dt>Home state</dt>
          <dd>{show(profile.home_state)}</dd>
          <dt>Qualification</dt>
          <dd>
            {education || '—'}
            {profile.final_year && ' (final year)'}
          </dd>
          <dt>Experience</dt>
          <dd>{profile.experience_years != null ? `${profile.experience_years} years` : '—'}</dd>
          <dt>Skills</dt>
          <dd>{show(profile.skills)}</dd>
          <dt>Locations</dt>
          <dd>{show(profile.preferred_locations)}</dd>
          <dt>Routine</dt>
          <dd>
            {profile.daily_minutes} min/day · {LANGUAGE_TEXT[profile.language]}
          </dd>
        </dl>
      </section>

      <section {...reveal(2, 'card')}>
        <div className="card-head">
          <h2>Your tracks</h2>
          <span className="small muted">{myTracks.length} chosen</span>
        </div>
        <ul className="list">
          {myTracks.map(({ track, track_id, target_date }, index) => (
            <li key={track_id}>
              <span>
                <strong>{trackLabel(track)}</strong>
                {index === 0 && ' · main'}
                <br />
                <span className="small muted">
                  {track.category.name}
                  {target_date && ` · target ${formatDate(target_date)}`}
                </span>
              </span>
              <span className={`badge ${track.category.sector === 'government' ? 'gov' : 'pvt'}`}>
                {track.kind === 'exam' ? 'Exam' : 'Role'}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
