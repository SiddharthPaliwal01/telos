import { describe, expect, it } from 'vitest';
import { buildPlan, type PlanTopic } from './planner';

const topic = (
  id: string,
  section: string,
  status: PlanTopic['status'] = 'not_started',
): PlanTopic => ({
  id,
  name: id,
  section,
  status,
});

const sections = [
  {
    name: 'Quant',
    topics: [topic('q1', 'Quant'), topic('q2', 'Quant'), topic('q3', 'Quant', 'done')],
  },
  { name: 'English', topics: [topic('e1', 'English'), topic('e2', 'English', 'learning')] },
];

describe('buildPlan', () => {
  it('skips done topics and starts with ones in progress', () => {
    const plan = buildPlan(sections, '2026-12-29', 60, { today: '2026-11-29' });
    expect(plan.remaining).toBe(4);
    expect(plan.days[0].topics[0].id).toBe('e2');
  });

  it('mixes sections day to day', () => {
    const plan = buildPlan(sections, null, 60, { today: '2026-11-29', horizon: 4 });
    expect(plan.days.map((d) => d.topics.map((t) => t.id))).toEqual([
      ['e2'],
      ['q1'],
      ['e1'],
      ['q2'],
    ]);
  });

  it('assumes a 30-day window without a future target date', () => {
    const plan = buildPlan(sections, '2026-01-01', 60, { today: '2026-11-29' });
    expect(plan.assumedWindow).toBe(true);
  });

  it('keeps about 15% of the time for revision', () => {
    const plan = buildPlan(sections, '2026-12-29', 60, { today: '2026-11-29' }); // 30 days
    expect(plan.revisionDays).toBe(5);
  });
});
