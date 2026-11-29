import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHead } from '@/components/ui/PageHead';
import { Skeleton } from '@/components/ui/Skeleton';
import { reveal } from '@/components/ui/reveal';
import { getApplications } from '@/features/applications/queries';
import { JobBoardSearch } from '@/features/opportunities/components/JobBoardSearch';
import { OfficialSources } from '@/features/opportunities/components/OfficialSources';
import { OpportunityCard } from '@/features/opportunities/components/OpportunityCard';
import { getOpenOpportunities } from '@/features/opportunities/queries';
import { getOnboardedProfile } from '@/features/profile/queries';
import { getMyTracks } from '@/features/tracks/queries';
import { daysUntil } from '@/lib/dates';

export const metadata: Metadata = { title: 'Opportunities' };

export default function OpportunitiesPage() {
  return (
    <>
      <PageHead
        eyebrow="Job hunt"
        title="Opportunities"
        description="Openings for your tracks with an eligibility check, plus official sources and job boards to search."
      />
      <Suspense fallback={<Skeleton lines={5} />}>
        <Opportunities />
      </Suspense>
    </>
  );
}

async function Opportunities() {
  const [profile, myTracks, openings, applications] = await Promise.all([
    getOnboardedProfile(),
    getMyTracks(),
    getOpenOpportunities(),
    getApplications(),
  ]);

  const myTrackIds = new Set(myTracks.map((t) => t.track_id));
  const trackedIds = new Set(applications.map((app) => app.opportunity_id));
  const isForMe = (trackIds: string[]) => trackIds.some((id) => myTrackIds.has(id));

  // Still open, soonest deadline first.
  const live = openings
    .filter((o) => !o.dates?.apply_by || daysUntil(o.dates.apply_by) >= 0)
    .sort((a, b) => (a.dates?.apply_by ?? '9999').localeCompare(b.dates?.apply_by ?? '9999'));
  const forMe = live.filter((o) => isForMe(o.track_ids));
  const others = live.filter((o) => !isForMe(o.track_ids));

  const examTracks = myTracks.filter((t) => t.track.kind === 'exam');
  const roleTracks = myTracks.filter((t) => t.track.kind === 'role');

  return (
    <div className="stack">
      <section>
        <div className="section-head">
          <h2 className="m-0">For your tracks</h2>
          <span className="small muted">{forMe.length} open</span>
        </div>
        <div className="job-list">
          {forMe.map((opportunity, i) => (
            <OpportunityCard
              key={opportunity.id}
              opportunity={opportunity}
              profile={profile}
              tracked={trackedIds.has(opportunity.id)}
              index={i + 1}
            />
          ))}
          {forMe.length === 0 && (
            <EmptyState title="No open notifications for your tracks right now">
              New ones will appear here once the automatic feed is switched on. Meanwhile, check the
              official sources below.
            </EmptyState>
          )}
        </div>
      </section>

      {roleTracks.length > 0 && (
        <section {...reveal(3, 'card')}>
          <div className="card-head">
            <h2>Search job boards</h2>
            <span className="badge pvt">Private roles</span>
          </div>
          <p className="small muted card-intro">
            Opens each site&apos;s search in a new tab, filled in with your role, city and
            experience. Found one you like? Add it in My applications.
          </p>
          <JobBoardSearch
            roles={roleTracks.map((t) => t.track.name)}
            locations={profile.preferred_locations}
            experience={profile.experience_years}
          />
        </section>
      )}

      {examTracks.length > 0 && (
        <section {...reveal(4, 'card')}>
          <div className="card-head">
            <h2>Official sources</h2>
            <span className="badge gov">Check these weekly</span>
          </div>
          <OfficialSources examTracks={examTracks} />
        </section>
      )}

      {others.length > 0 && (
        <section>
          <div className="section-head">
            <h2 className="m-0">Other open notifications</h2>
            <span className="small muted">Not on your tracks</span>
          </div>
          <div className="job-list">
            {others.map((opportunity, i) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
                profile={profile}
                tracked={trackedIds.has(opportunity.id)}
                index={i + 5}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
