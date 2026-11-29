import { addDays, daysUntil, todayISO } from '@/lib/dates';
import type { TopicStatus } from '@/types';

/**
 * Builds a day-by-day study plan from the topics still left, the target date and
 * daily study time. Plain code, no AI: topics are interleaved across sections so
 * each day mixes subjects, and the last ~15% of the time is kept for revision.
 */

export type PlanTopic = { id: string; name: string; section: string; status: TopicStatus };
export type PlanDay = { date: string; topics: PlanTopic[] };
export type StudyPlan = {
  days: PlanDay[];
  topicsPerDay: number;
  remaining: number;
  revisionDays: number;
  minutesPerTopic: number;
  /** More topics per day than the daily study time comfortably allows. */
  overloaded: boolean;
  /** No future target date, so a 30-day window was assumed. */
  assumedWindow: boolean;
};

const DEFAULT_WINDOW_DAYS = 30;
const REVISION_SHARE = 0.15;
const COMFORTABLE_MINUTES_PER_TOPIC = 40;

export function buildPlan(
  sections: { name: string; topics: PlanTopic[] }[],
  targetDate: string | null,
  dailyMinutes: number,
  { horizon = 7, today = todayISO() } = {},
): StudyPlan {
  const queue = orderTopics(sections);

  const daysLeft = targetDate ? daysUntil(targetDate, today) : 0;
  const assumedWindow = daysLeft <= 0;
  const totalDays = assumedWindow ? DEFAULT_WINDOW_DAYS : daysLeft;
  const revisionDays = totalDays >= 7 ? Math.max(1, Math.round(totalDays * REVISION_SHARE)) : 0;
  const studyDays = Math.max(1, totalDays - revisionDays);
  const topicsPerDay = Math.max(1, Math.ceil(queue.length / studyDays));
  const minutes = dailyMinutes || 60;

  const days = Array.from({ length: horizon }, (_, day) => ({
    date: addDays(today, day),
    topics: queue.slice(day * topicsPerDay, (day + 1) * topicsPerDay),
  }));

  return {
    days,
    topicsPerDay,
    remaining: queue.length,
    revisionDays,
    minutesPerTopic: Math.round(minutes / topicsPerDay),
    overloaded: topicsPerDay > Math.max(1, Math.floor(minutes / COMFORTABLE_MINUTES_PER_TOPIC)),
    assumedWindow,
  };
}

/** Unfinished topics: ones in progress first, then one from each section in turn. */
function orderTopics(sections: { topics: PlanTopic[] }[]): PlanTopic[] {
  const unfinished = sections.map((section) => section.topics.filter((t) => t.status !== 'done'));
  const inProgress = unfinished.flat().filter((t) => t.status === 'learning');
  const queues = unfinished.map((topics) => topics.filter((t) => t.status !== 'learning'));

  const ordered = [...inProgress];
  while (queues.some((q) => q.length > 0)) {
    for (const q of queues) {
      const next = q.shift();
      if (next) ordered.push(next);
    }
  }
  return ordered;
}
