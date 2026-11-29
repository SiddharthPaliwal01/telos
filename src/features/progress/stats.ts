import type { ErrorEntry, MockResult, Topic, TopicStatus } from '@/types';

/** Calculations for the Progress page. Pure functions: easy to read and test. */

export type ScorePoint = { date: string; label: string; percent: number };

/** Each mock as a percentage of its maximum, oldest first. */
export function scoreTrend(mocks: MockResult[]): ScorePoint[] {
  return mocks
    .filter((mock) => mock.max_total)
    .map((mock) => ({
      date: mock.taken_on,
      label: mock.name,
      percent: Math.round(((mock.total ?? 0) / mock.max_total!) * 100),
    }));
}

export function average(numbers: number[]): number {
  return numbers.length ? Math.round(numbers.reduce((sum, n) => sum + n, 0) / numbers.length) : 0;
}

/** Average % per exam section across all mocks, weakest first. */
export function sectionAverages(mocks: MockResult[]): { section: string; percent: number }[] {
  const totals = new Map<string, { sum: number; count: number }>();
  for (const mock of mocks) {
    for (const [section, { score, max }] of Object.entries(mock.section_scores ?? {})) {
      if (!max) continue; // sections imported without a maximum can't be compared
      const entry = totals.get(section) ?? { sum: 0, count: 0 };
      totals.set(section, { sum: entry.sum + (score / max) * 100, count: entry.count + 1 });
    }
  }
  return [...totals]
    .map(([section, { sum, count }]) => ({ section, percent: Math.round(sum / count) }))
    .sort((a, b) => a.percent - b.percent);
}

/** Topics with the most unfixed mistakes, e.g. "Quant · Trains" ×3. */
export function repeatedMistakes(
  mistakes: ErrorEntry[],
  limit = 6,
): { topic: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const mistake of mistakes) {
    if (mistake.resolved) continue;
    const key = [mistake.subject, mistake.topic_text].filter(Boolean).join(' · ');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/** How many of a track's topics are done. */
export function topicCoverage(
  topics: Topic[],
  progress: Map<string, TopicStatus>,
  trackId: string,
) {
  const leaves = topics.filter((topic) => topic.track_id === trackId && topic.parent_id);
  const done = leaves.filter((topic) => progress.get(topic.id) === 'done').length;
  return { done, total: leaves.length };
}
