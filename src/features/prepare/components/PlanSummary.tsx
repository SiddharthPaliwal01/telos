import Link from 'next/link';
import { Ring } from '@/components/ui/Ring';
import { daysUntil, formatDate } from '@/lib/dates';
import type { StudyPlan } from '../planner';

type Props = {
  plan: StudyPlan;
  done: number;
  total: number;
  targetDate: string | null;
  dailyMinutes: number;
};

/** Coverage ring plus the key numbers behind the plan. */
export function PlanSummary({ plan, done, total, targetDate, dailyMinutes }: Props) {
  const covered = total ? done / total : 0;
  return (
    <>
      <div className="ring-row">
        <Ring value={covered} label={`${Math.round(covered * 100)}%`} sub="covered" />
        <dl className="kv grow">
          <dt>Target</dt>
          <dd>
            {targetDate ? (
              `${formatDate(targetDate)} · ${Math.max(0, daysUntil(targetDate))} days`
            ) : (
              <Link href="/onboarding">Set a date</Link>
            )}
          </dd>
          <dt>Left</dt>
          <dd>{plan.remaining} topics</dd>
          <dt>Pace</dt>
          <dd>
            {plan.topicsPerDay} topic{plan.topicsPerDay === 1 ? '' : 's'}/day · ~
            {plan.minutesPerTopic} min each
          </dd>
          <dt>Revision</dt>
          <dd>{plan.revisionDays ? `Last ${plan.revisionDays} days for revision & mocks` : '—'}</dd>
        </dl>
      </div>
      {plan.assumedWindow && (
        <p className="small muted mt-md">No upcoming target date, so this plan assumes 30 days.</p>
      )}
      {plan.overloaded && (
        <p className="form-error mt-md">
          That&apos;s a heavy pace for {dailyMinutes} minutes a day. Consider more study time or a
          later target.
        </p>
      )}
    </>
  );
}
