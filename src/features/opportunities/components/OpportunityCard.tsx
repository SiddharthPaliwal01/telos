import { Avatar } from '@/components/ui/Avatar';
import { DueBadge, SectorBadge, VerdictBadge } from '@/components/ui/badges';
import { Icon } from '@/components/ui/Icon';
import { reveal } from '@/components/ui/reveal';
import { formatDate } from '@/lib/dates';
import { checkEligibility } from '@/lib/eligibility';
import type { Opportunity, Profile } from '@/types';
import { TrackButton } from './TrackButton';

type Props = { opportunity: Opportunity; profile: Profile; tracked: boolean; index: number };

/** One opening in the feed, with an eligibility check against the user's profile. */
export function OpportunityCard({ opportunity: o, profile, tracked, index }: Props) {
  const verdict = checkEligibility(o.eligibility, profile, o.dates?.apply_by);

  return (
    <article {...reveal(index, 'job')}>
      <Avatar text={o.org || o.title} />

      <div>
        <div className="title">{o.title}</div>
        <div className="meta">
          {o.org && <strong>{o.org}</strong>}
          {o.location && (
            <span>
              <Icon name="pin" />
              {o.location}
            </span>
          )}
          {o.vacancies && (
            <span>
              <Icon name="users" />
              {o.vacancies} posts
            </span>
          )}
          {o.salary && (
            <span>
              <Icon name="rupee" />
              {o.salary}
            </span>
          )}
          {o.dates?.apply_by && (
            <span>
              <Icon name="clock" />
              Apply by {formatDate(o.dates.apply_by)}
            </span>
          )}
        </div>
        <div className="badges">
          <SectorBadge government={o.kind === 'notification'} />
          <VerdictBadge verdict={verdict} />
          <DueBadge date={o.dates?.apply_by} label="Apply" />
          {o.trust === 'unverified' && (
            <span className="badge warn" title="Found on a job-alert site">
              Verify on official site
            </span>
          )}
        </div>
        <p className="small muted mt-sm">{verdict.reasons.join(' · ')}</p>
      </div>

      <div className="side">
        <div className="row gap-xs">
          {o.source_url && (
            <a className="btn small" href={o.source_url} target="_blank" rel="noopener">
              <Icon name="external" /> Official
            </a>
          )}
          <TrackButton opportunityId={o.id} tracked={tracked} />
        </div>
      </div>
    </article>
  );
}
