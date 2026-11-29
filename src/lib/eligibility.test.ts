import { describe, expect, it } from 'vitest';
import type { Profile } from '@/types';
import { checkEligibility } from './eligibility';

const profile = (overrides: Partial<Profile> = {}): Profile => ({
  id: 'u1',
  name: 'Test',
  dob: '2000-06-15',
  reservation_category: 'General',
  pwbd: false,
  extra_age_relaxation: 0,
  home_state: null,
  qualification: 'Graduate',
  degree: null,
  passing_year: null,
  final_year: false,
  experience_years: null,
  skills: [],
  preferred_locations: [],
  expected_salary: null,
  goal: 'both',
  language: 'en',
  daily_minutes: 60,
  onboarded_at: null,
  ...overrides,
});

describe('checkEligibility', () => {
  it('passes when age and qualification fit', () => {
    const verdict = checkEligibility(
      { age_min: 18, age_max: 32, qualification: 'Graduate' },
      profile(),
      '2026-12-01',
    );
    expect(verdict.state).toBe('eligible');
  });

  it('fails when over the age limit', () => {
    const verdict = checkEligibility({ age_max: 25 }, profile(), '2026-12-01');
    expect(verdict.state).toBe('not_eligible');
    expect(verdict.reasons[0]).toMatch(/above 25/);
  });

  it('adds category age relaxation (OBC +3)', () => {
    const verdict = checkEligibility(
      { age_max: 25 },
      profile({ reservation_category: 'OBC' }),
      '2026-12-01',
    );
    expect(verdict.state).toBe('eligible');
  });

  it('fails when the qualification is too low', () => {
    const verdict = checkEligibility(
      { qualification: 'Postgraduate', age_max: 40 },
      profile(),
      '2026-12-01',
    );
    expect(verdict.state).toBe('not_eligible');
  });

  it('is unknown when profile details are missing', () => {
    expect(checkEligibility({ age_max: 30 }, profile({ dob: null })).state).toBe('unknown');
  });

  it('is unknown when the opening has no rules yet', () => {
    expect(checkEligibility({}, profile()).state).toBe('unknown');
  });
});
