/** What the "Log a mock" form holds. */
export type MockDraft = {
  trackId: string;
  takenOn: string;
  name: string;
  platform: string;
  stage: string;
  /** One row per exam section; scores are strings while typing. */
  sections: { name: string; score: string; max: number; qualifying?: boolean }[];
  /** Used when the track has no known pattern. */
  total: string;
  maxTotal: string;
  percentile: string;
  weakAreas: string;
};

/** What the "Add mistake" form holds. */
export type MistakeDraft = {
  trackId: string;
  subject: string;
  topic: string;
  reason: string;
  rule: string;
};

export const MISTAKE_REASONS = [
  'Concept gap',
  'Calculation slip',
  'Misread question',
  'Ran out of time',
  'Guessed',
] as const;
