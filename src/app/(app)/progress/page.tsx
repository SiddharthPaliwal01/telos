import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { LineChart } from '@/components/ui/LineChart';
import { PageHead } from '@/components/ui/PageHead';
import { Ring } from '@/components/ui/Ring';
import { Skeleton } from '@/components/ui/Skeleton';
import { Stat } from '@/components/ui/Stat';
import { reveal } from '@/components/ui/reveal';
import { PipelineBars } from '@/features/applications/components/PipelineBars';
import { getApplications } from '@/features/applications/queries';
import { getMistakes, getMocks } from '@/features/practice/queries';
import { getTopicProgress } from '@/features/prepare/queries';
import { getOnboardedProfile } from '@/features/profile/queries';
import { PercentBars } from '@/features/progress/components/PercentBars';
import {
  average,
  repeatedMistakes,
  scoreTrend,
  sectionAverages,
  topicCoverage,
} from '@/features/progress/stats';
import { trackLabel } from '@/features/tracks/labels';
import { getMyTracks, getTopics } from '@/features/tracks/queries';

export const metadata: Metadata = { title: 'Progress' };

export default function ProgressPage() {
  return (
    <>
      <PageHead
        eyebrow="Prepare"
        title="Progress"
        description="How your mocks, syllabus and applications are going."
      />
      <Suspense fallback={<Skeleton lines={6} />}>
        <Progress />
      </Suspense>
    </>
  );
}

async function Progress() {
  await getOnboardedProfile();
  const myTracks = await getMyTracks();
  const [mocks, mistakes, applications, topics, topicProgress] = await Promise.all([
    getMocks(),
    getMistakes(),
    getApplications(),
    getTopics(myTracks.map((t) => t.track_id)),
    getTopicProgress(),
  ]);

  const trend = scoreTrend(mocks);
  const percents = trend.map((point) => point.percent);
  const sections = sectionAverages(mocks);
  const repeated = repeatedMistakes(mistakes);
  const openMistakes = mistakes.filter((m) => !m.resolved).length;

  return (
    <>
      <div className="stats">
        <div {...reveal(1)}>
          <Stat label="Mocks taken" value={mocks.length} icon="chart" />
        </div>
        <div {...reveal(2)}>
          <Stat
            label="Average score"
            value={average(percents)}
            suffix="%"
            icon="target"
            tone="info"
          />
        </div>
        <div {...reveal(3)}>
          <Stat
            label="Best score"
            value={percents.length ? Math.max(...percents) : 0}
            suffix="%"
            icon="sparkle"
            tone="good"
          />
        </div>
        <div {...reveal(4)}>
          <Stat label="Open mistakes" value={openMistakes} icon="flag" tone="warn" />
        </div>
      </div>

      <div className="grid cols-2 align-start">
        <section {...reveal(5, 'card')}>
          <div className="card-head">
            <h2>Score trend</h2>
            <Link href="/practice">Log a mock →</Link>
          </div>
          <LineChart points={trend} />
        </section>

        <section {...reveal(6, 'card')}>
          <div className="card-head">
            <h2>Weakest sections</h2>
          </div>
          {sections.length > 0 ? (
            <PercentBars
              items={sections.map(({ section, percent }) => ({ label: section, percent }))}
            />
          ) : (
            <EmptyState title="No section scores yet">Log a mock with section scores.</EmptyState>
          )}
          {repeated.length > 0 && (
            <>
              <h3 className="mt-lg">Most repeated mistakes</h3>
              <ul className="list">
                {repeated.map(({ topic, count }) => (
                  <li key={topic}>
                    <span>{topic}</span>
                    <span className="badge bad">{count} open</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section {...reveal(7, 'card')}>
          <div className="card-head">
            <h2>Syllabus covered</h2>
            <Link href="/prepare">Prepare →</Link>
          </div>
          {myTracks.map(({ track_id, track }) => {
            const { done, total } = topicCoverage(topics, topicProgress, track_id);
            return (
              <div key={track_id} className="ring-row compact">
                <Ring
                  value={total ? done / total : 0}
                  label={total ? `${Math.round((done / total) * 100)}%` : '—'}
                />
                <div>
                  <strong>{trackLabel(track)}</strong>
                  <p className="small muted m-0">
                    {total ? `${done} of ${total} topics done` : 'Not researched yet'}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        <section {...reveal(8, 'card')}>
          <div className="card-head">
            <h2>Applications</h2>
            <Link href="/applications">All →</Link>
          </div>
          {applications.length === 0 ? (
            <EmptyState title="No applications yet">Track openings from Opportunities.</EmptyState>
          ) : (
            <div className="grid cols-2 gap-lg">
              <div>
                <h3>
                  <span className="badge gov">Government</span>
                </h3>
                <PipelineBars applications={applications} kind="government" />
              </div>
              <div>
                <h3>
                  <span className="badge pvt">Private</span>
                </h3>
                <PipelineBars applications={applications} kind="private" />
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
