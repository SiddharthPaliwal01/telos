import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { DueBadge } from '@/components/ui/badges';
import { DateChip } from '@/components/ui/DateChip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { PageHead } from '@/components/ui/PageHead';
import { Skeleton } from '@/components/ui/Skeleton';
import { reveal } from '@/components/ui/reveal';
import { getApplications } from '@/features/applications/queries';
import { buildCalendar, groupByMonth } from '@/features/calendar/events';
import { getOpenOpportunities } from '@/features/opportunities/queries';
import { getOnboardedProfile } from '@/features/profile/queries';
import { getMyTracks } from '@/features/tracks/queries';
import { daysUntil, formatDate } from '@/lib/dates';

export const metadata: Metadata = { title: 'Calendar' };

type SearchParams = Promise<{ past?: string }>;

export default function CalendarPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <PageHead
        eyebrow="Job hunt"
        title="Calendar"
        description="Deadlines, exams, interviews and your target dates in one timeline."
      />
      <Suspense fallback={<Skeleton lines={4} />}>
        <Calendar searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Calendar({ searchParams }: { searchParams: SearchParams }) {
  await getOnboardedProfile();
  const [{ past }, applications, myTracks, openings] = await Promise.all([
    searchParams,
    getApplications(),
    getMyTracks(),
    getOpenOpportunities(),
  ]);
  const showPast = past === '1';
  const events = buildCalendar(applications, myTracks, openings).filter(
    (event) => showPast || daysUntil(event.date) >= 0,
  );

  return (
    <>
      <div className="row mb-md">
        <Link className="btn small" href={showPast ? '/calendar' : '/calendar?past=1'}>
          <Icon name="clock" /> {showPast ? 'Hide past dates' : 'Show past dates'}
        </Link>
        <span className="small muted">
          {events.length} date{events.length === 1 ? '' : 's'}
        </span>
      </div>

      {events.length === 0 ? (
        <EmptyState
          title="No dates yet"
          action={
            <Link className="btn" href="/applications">
              <Icon name="briefcase" /> My applications
            </Link>
          }
        >
          Add a deadline, exam or interview date to an application, or a target date to a track.
        </EmptyState>
      ) : (
        <div className="stack">
          {groupByMonth(events).map(([month, monthEvents], index) => (
            <section key={month} {...reveal(index + 1, 'card')}>
              <div className="card-head">
                <h2>{formatDate(`${month}-01`, { month: 'long', year: 'numeric' })}</h2>
                <span className="small muted">{monthEvents.length} dates</span>
              </div>
              <ul className="timeline">
                {monthEvents.map((event, i) => (
                  <li key={`${event.date}-${event.title}-${i}`} className={event.sector}>
                    <DateChip date={event.date} />
                    <div className="tl-body">
                      <strong>{event.label}</strong>
                      <span>
                        {event.title}
                        {event.detail && ` · ${event.detail}`}
                      </span>
                    </div>
                    <div className="tl-side">
                      {event.source === 'opening' && (
                        <Link className="badge info" href="/opportunities">
                          Track
                        </Link>
                      )}
                      <DueBadge date={event.date} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
