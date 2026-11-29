import { formatDate } from '@/lib/dates';
import type { StudyPlan } from '../planner';

/** The next 7 days of the plan. */
export function WeekPlan({ plan }: { plan: StudyPlan }) {
  return (
    <>
      {plan.days.map((day, index) => (
        <div key={day.date} className="plan-day">
          <div className="when">
            <b>{Number(day.date.slice(8))}</b>
            {index === 0 ? 'Today' : formatDate(day.date, { weekday: 'short' })}
          </div>
          {day.topics.length > 0 ? (
            <ul>
              {day.topics.map((topic) => (
                <li key={topic.id}>
                  {topic.name} <span className="small muted">· {topic.section}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted m-0">
              {plan.remaining
                ? 'Revision & a full mock'
                : 'All topics covered: revise and take mocks'}
            </p>
          )}
        </div>
      ))}
    </>
  );
}
