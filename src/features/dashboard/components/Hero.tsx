import Link from 'next/link';
import { Greeting } from '@/components/layout/Greeting';
import { Icon } from '@/components/ui/Icon';
import { reveal } from '@/components/ui/reveal';
import { trackLabel } from '@/features/tracks/labels';
import { daysUntil, formatDate, todayISO } from '@/lib/dates';
import type { Profile, UserTrack } from '@/types';

/** Greeting, a one-line summary, quick actions and a countdown to the next target date. */
export function Hero({ profile, tracks }: { profile: Profile; tracks: UserTrack[] }) {
  const names = tracks.map(({ track }) => trackLabel(track));
  const trackList =
    names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];

  const next = tracks
    .filter((t) => t.target_date && daysUntil(t.target_date) >= 0)
    .sort((a, b) => a.target_date!.localeCompare(b.target_date!))[0];

  return (
    <section {...reveal(0, 'hero card')}>
      <div>
        <p className="eyebrow">
          {formatDate(todayISO(), { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <Greeting name={profile.name} />
        <p className="sub">
          You&apos;re working towards <strong>{trackList}</strong>. Study time set to{' '}
          <strong>{profile.daily_minutes} minutes</strong> a day.
        </p>
        <div className="row">
          <Link className="btn primary" href="/opportunities">
            <Icon name="search" /> Opportunities
          </Link>
          <Link className="btn" href="/prepare">
            <Icon name="book" /> Prepare
          </Link>
          <Link className="btn ghost" href="/onboarding">
            <Icon name="edit" /> Change goals
          </Link>
        </div>
      </div>

      <div className="hero-side">{next ? <Countdown next={next} /> : <NoTarget />}</div>
    </section>
  );
}

function Countdown({ next }: { next: UserTrack }) {
  const days = daysUntil(next.target_date!);
  return (
    <>
      <div className="countdown">
        {days === 0 ? (
          <span className="num">Today</span>
        ) : (
          <>
            <span className="num">{days}</span>
            <span>days</span>
          </>
        )}
      </div>
      <div>
        <p>
          until <strong>{trackLabel(next.track)}</strong>
        </p>
        <p className="small">
          {next.track.kind === 'exam' ? 'Target exam date' : 'Target hiring date'} ·{' '}
          {formatDate(next.target_date!)}
        </p>
      </div>
    </>
  );
}

function NoTarget() {
  return (
    <>
      <div className="countdown">
        <span className="num">—</span>
      </div>
      <p>
        No target dates yet.
        <br />
        <Link href="/onboarding">Add one</Link>
      </p>
    </>
  );
}
