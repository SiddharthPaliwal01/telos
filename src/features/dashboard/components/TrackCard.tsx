import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { reveal } from '@/components/ui/reveal';
import { trackLabel } from '@/features/tracks/labels';
import { ageOn, daysUntil, formatDate, todayISO } from '@/lib/dates';
import type { PatternStage, Profile, UserTrack } from '@/types';

const RESEARCH_STATUS = {
  researched: ['good', 'Researched'],
  in_progress: ['warn', 'Partly researched'],
  needs_research: ['', 'Not researched yet'],
} as const;

type Props = {
  userTrack: UserTrack;
  isMain: boolean;
  pattern?: PatternStage[];
  topicCount: number;
  profile: Profile;
  index: number;
};

/** Summary card for one of the user's tracks. */
export function TrackCard({ userTrack, isMain, pattern, topicCount, profile, index }: Props) {
  const { track, target_date: targetDate } = userTrack;
  const [tone, researchLabel] = RESEARCH_STATUS[track.research_status];
  const isExam = track.kind === 'exam';

  return (
    <section {...reveal(index, 'card track-card')}>
      <div className="track-top">
        <Avatar text={trackLabel(track)} seed={track.slug} />
        <div className="grow">
          <h3>{trackLabel(track)}</h3>
          <div className="small muted">{track.name}</div>
        </div>
        {isMain && <span className="badge info">Main</span>}
      </div>

      <div className="row gap-xs">
        <span className={`badge ${track.category.sector === 'government' ? 'gov' : 'pvt'}`}>
          {track.category.name}
        </span>
        <span className={`badge ${tone}`}>{researchLabel}</span>
      </div>

      <dl className="kv">
        {track.conducting_body && (
          <>
            <dt>Conducted by</dt>
            <dd>{track.conducting_body}</dd>
          </>
        )}
        <dt>Target</dt>
        <dd>{targetDate ? targetText(targetDate) : <span className="muted">Not set</span>}</dd>
        {isExam && (
          <>
            <dt>Pattern</dt>
            <dd>
              {pattern?.length ? (
                patternText(pattern)
              ) : (
                <span className="muted">Will be filled from the official notification</span>
              )}
            </dd>
          </>
        )}
        <dt>{isExam ? 'Syllabus' : 'Skills'}</dt>
        <dd>
          {topicCount ? (
            `${topicCount} topics mapped`
          ) : (
            <span className="muted">To be researched</span>
          )}
        </dd>
        {isExam && profile.dob && (
          <>
            <dt>Your age</dt>
            <dd>
              {ageOn(profile.dob, targetDate ?? todayISO())} on{' '}
              {targetDate ? 'the target date' : 'today'}
            </dd>
          </>
        )}
      </dl>

      {track.official_url && (
        <a
          className="btn small align-self-start"
          href={track.official_url}
          target="_blank"
          rel="noopener"
        >
          <Icon name="external" /> Official site
        </a>
      )}
    </section>
  );
}

function targetText(date: string): string {
  const days = daysUntil(date);
  return `${formatDate(date)} · ${days >= 0 ? `${days} days left` : 'passed'}`;
}

/** "Tier 1: 100 Qs · Tier 2 Paper I: 130 Qs" (qualifying sections not counted). */
function patternText(stages: PatternStage[]): string {
  return stages
    .map((stage) => {
      const questions = stage.sections
        .filter((s) => !s.qualifying)
        .reduce((sum, s) => sum + s.questions, 0);
      return `${stage.name}: ${questions} Qs`;
    })
    .join(' · ');
}
