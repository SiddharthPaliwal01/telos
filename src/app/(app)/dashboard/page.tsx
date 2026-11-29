import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { Stat } from '@/components/ui/Stat';
import { reveal } from '@/components/ui/reveal';
import { BuildProgress } from '@/features/dashboard/components/BuildProgress';
import { Hero } from '@/features/dashboard/components/Hero';
import { TrackCard } from '@/features/dashboard/components/TrackCard';
import { profileCompleteness } from '@/features/dashboard/profile-completeness';
import { getOnboardedProfile } from '@/features/profile/queries';
import { countTopicsByTrack, getMyTracks, getPatterns, getTopics } from '@/features/tracks/queries';
import { daysUntil } from '@/lib/dates';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="stack">
          <Skeleton lines={3} />
          <Skeleton lines={2} />
        </div>
      }
    >
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const profile = await getOnboardedProfile();
  const myTracks = await getMyTracks();
  const trackIds = myTracks.map((t) => t.track_id);
  const [patterns, topics] = await Promise.all([getPatterns(trackIds), getTopics(trackIds)]);
  const topicCounts = countTopicsByTrack(topics);
  const mainTarget = myTracks[0]?.target_date;

  if (myTracks.length === 0) {
    return (
      <EmptyState
        title="No tracks yet"
        action={
          <Link className="btn primary" href="/onboarding">
            Pick your tracks
          </Link>
        }
      />
    );
  }

  return (
    <>
      <Hero profile={profile} tracks={myTracks} />

      <div className="stats">
        <div {...reveal(1)}>
          <Stat label="Your tracks" value={myTracks.length} icon="layers" />
        </div>
        <div {...reveal(2)}>
          <Stat
            label="Days to main target"
            value={mainTarget ? Math.max(0, daysUntil(mainTarget)) : '—'}
            icon="calendar"
            tone="warn"
          />
        </div>
        <div {...reveal(3)}>
          <Stat
            label="Daily study time"
            value={profile.daily_minutes ?? '—'}
            suffix=" min"
            icon="clock"
            tone="info"
          />
        </div>
        <div {...reveal(4)}>
          <Stat
            label="Profile complete"
            value={profileCompleteness(profile, myTracks)}
            suffix="%"
            icon="user"
            tone="good"
          />
        </div>
      </div>

      <div className="grid cols-2">
        {myTracks.map((userTrack, index) => (
          <TrackCard
            key={userTrack.track_id}
            userTrack={userTrack}
            isMain={index === 0}
            pattern={patterns.get(userTrack.track_id)}
            topicCount={topicCounts.get(userTrack.track_id) ?? 0}
            profile={profile}
            index={5 + index}
          />
        ))}
        <BuildProgress index={6 + myTracks.length} />
      </div>
    </>
  );
}
