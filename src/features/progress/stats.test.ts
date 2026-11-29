import { describe, expect, it } from 'vitest';
import type { ErrorEntry, MockResult } from '@/types';
import { average, repeatedMistakes, scoreTrend, sectionAverages } from './stats';

const mock = (overrides: Partial<MockResult>): MockResult => ({
  id: 'm',
  track_id: null,
  taken_on: '2026-11-01',
  name: 'Mock',
  platform: null,
  stage: null,
  section_scores: {},
  total: 0,
  max_total: 200,
  percentile: null,
  weak_areas: null,
  ...overrides,
});

describe('progress stats', () => {
  it('turns mocks into percentages', () => {
    expect(scoreTrend([mock({ total: 150 }), mock({ total: 100, max_total: null })])).toEqual([
      { date: '2026-11-01', label: 'Mock', percent: 75 },
    ]);
  });

  it('averages each section, weakest first', () => {
    const mocks = [
      mock({ section_scores: { Quant: { score: 40, max: 50 }, English: { score: 20, max: 50 } } }),
      mock({ section_scores: { Quant: { score: 30, max: 50 }, English: { score: 30, max: 50 } } }),
    ];
    expect(sectionAverages(mocks)).toEqual([
      { section: 'English', percent: 50 },
      { section: 'Quant', percent: 70 },
    ]);
  });

  it('counts unfixed mistakes per topic', () => {
    const entry = (topic: string, resolved = false) =>
      ({ subject: 'Quant', topic_text: topic, resolved }) as ErrorEntry;
    expect(
      repeatedMistakes([entry('Trains'), entry('Trains'), entry('Boats'), entry('Trains', true)]),
    ).toEqual([
      { topic: 'Quant · Trains', count: 2 },
      { topic: 'Quant · Boats', count: 1 },
    ]);
  });

  it('averages to 0 for an empty list', () => {
    expect(average([])).toBe(0);
  });
});
