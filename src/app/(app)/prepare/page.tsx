import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { PageHead } from '@/components/ui/PageHead';
import { Skeleton } from '@/components/ui/Skeleton';
import { reveal } from '@/components/ui/reveal';
import { countContentByTopic } from '@/features/content/queries';
import { PlanSummary } from '@/features/prepare/components/PlanSummary';
import { TopicList } from '@/features/prepare/components/TopicList';
import { TrackTabs } from '@/features/prepare/components/TrackTabs';
import { WeekPlan } from '@/features/prepare/components/WeekPlan';
import { buildPlan } from '@/features/prepare/planner';
import { getTopicProgress } from '@/features/prepare/queries';
import { buildSyllabus } from '@/features/prepare/syllabus';
import { getOnboardedProfile } from '@/features/profile/queries';
import { trackLabel } from '@/features/tracks/labels';
import { getMyTracks, getTopics } from '@/features/tracks/queries';
import type { TopicStatus } from '@/types';

export const metadata: Metadata = { title: 'Prepare' };

type SearchParams = Promise<{ track?: string }>;

export default function PreparePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <PageHead
        eyebrow="Prepare"
        title="Prepare"
        description="Your syllabus or skill map for each track, and a plan for the next 7 days built from your target date and study time."
      />
      <Suspense fallback={<Skeleton lines={6} />}>
        <Prepare searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Prepare({ searchParams }: { searchParams: SearchParams }) {
  const [profile, myTracks, { track: wantedSlug }] = await Promise.all([
    getOnboardedProfile(),
    getMyTracks(),
    searchParams,
  ]);
  if (myTracks.length === 0) {
    return (
      <EmptyState
        title="No tracks yet"
        action={
          <Link className="btn primary" href="/onboarding">
            Pick tracks
          </Link>
        }
      />
    );
  }

  const current = myTracks.find((t) => t.track.slug === wantedSlug) ?? myTracks[0];
  const [topics, progress, contentCounts] = await Promise.all([
    getTopics([current.track_id]),
    getTopicProgress(),
    countContentByTopic(),
  ]);
  const syllabus = buildSyllabus(topics);
  const statusOf = (topicId: string): TopicStatus => progress.get(topicId) ?? 'not_started';
  const allTopics = syllabus.flatMap((section) => section.topics);
  const tabs = <TrackTabs tracks={myTracks} currentId={current.track_id} />;

  if (allTopics.length === 0) {
    return (
      <>
        {tabs}
        <EmptyState
          title={`${trackLabel(current.track)} hasn't been researched yet`}
          action={
            current.track.official_url && (
              <a className="btn" href={current.track.official_url} target="_blank" rel="noopener">
                <Icon name="external" /> Official site
              </a>
            )
          }
        >
          Its {current.track.kind === 'exam' ? 'syllabus' : 'skill map'} will be built from official
          and open sources once the research step is switched on.
        </EmptyState>
      </>
    );
  }

  const done = allTopics.filter((topic) => statusOf(topic.id) === 'done').length;
  const learning = allTopics.filter((topic) => statusOf(topic.id) === 'learning').length;
  const plan = buildPlan(
    syllabus.map((section) => ({
      name: section.name,
      topics: section.topics.map((topic) => ({
        ...topic,
        section: section.name,
        status: statusOf(topic.id),
      })),
    })),
    current.target_date,
    profile.daily_minutes ?? 60,
  );

  return (
    <>
      {tabs}
      <div className="grid cols-2 align-start">
        <section {...reveal(1, 'card')}>
          <div className="card-head">
            <h2>{current.track.kind === 'exam' ? 'Syllabus' : 'Skills'}</h2>
            <span className="small muted">
              {done} done · {learning} learning · {allTopics.length - done - learning} to do
            </span>
          </div>
          <TopicList
            sections={syllabus}
            initialStatus={Object.fromEntries(
              allTopics.map((topic) => [topic.id, statusOf(topic.id)]),
            )}
            contentCounts={Object.fromEntries(contentCounts)}
          />
        </section>

        <div className="stack">
          <section {...reveal(2, 'card')}>
            <PlanSummary
              plan={plan}
              done={done}
              total={allTopics.length}
              targetDate={current.target_date}
              dailyMinutes={profile.daily_minutes ?? 60}
            />
          </section>
          <section {...reveal(3, 'card')}>
            <div className="card-head">
              <h2>Next 7 days</h2>
              <span className="small muted">Updates as you mark topics done</span>
            </div>
            <WeekPlan plan={plan} />
          </section>
        </div>
      </div>
    </>
  );
}
