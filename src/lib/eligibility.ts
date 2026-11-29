import { ageOn, todayISO } from './dates';
import type { EligibilityRules, Profile } from '@/types';

/**
 * "Can I apply?" — compares an opening's rules with a profile.
 * Returns a verdict plus the reasons, so the UI can explain itself.
 */

export type Verdict = { state: 'eligible' | 'not_eligible' | 'unknown'; reasons: string[] };

/** Higher number = higher qualification. Diploma sits between 12th and Graduate. */
const QUALIFICATION_RANK: Record<string, number> = {
  Any: 0,
  '10th': 1,
  '12th': 2,
  Diploma: 2.5,
  Graduate: 3,
  Postgraduate: 4,
};

/** Extra years on the upper age limit (the usual central-government rule). */
const AGE_RELAXATION: Record<string, number> = { General: 0, EWS: 0, OBC: 3, SC: 5, ST: 5 };
const PWBD_RELAXATION = 10;

export function checkEligibility(
  rules: EligibilityRules,
  profile: Profile,
  applyBy?: string | null,
): Verdict {
  const reasons: string[] = [];
  let failed = false;
  let missingInfo = false;

  // Age
  if (rules.age_min != null || rules.age_max != null) {
    if (!profile.dob) {
      missingInfo = true;
      reasons.push('Add your date of birth to check age');
    } else {
      const age = ageOn(profile.dob, rules.age_cutoff ?? applyBy ?? todayISO());
      const relaxation =
        (AGE_RELAXATION[profile.reservation_category ?? 'General'] ?? 0) +
        (profile.pwbd ? PWBD_RELAXATION : 0) +
        (profile.extra_age_relaxation ?? 0);
      const maxAge = rules.age_max != null ? rules.age_max + relaxation : null;

      if (rules.age_min != null && age < rules.age_min) {
        failed = true;
        reasons.push(`Age ${age} is below ${rules.age_min}`);
      } else if (maxAge != null && age > maxAge) {
        failed = true;
        reasons.push(`Age ${age} is above ${maxAge}`);
      } else {
        reasons.push(`Age ${age} fits`);
      }
    }
  }

  // Qualification
  if (rules.qualification && rules.qualification !== 'Any') {
    const mine = profile.qualification ? QUALIFICATION_RANK[profile.qualification] : undefined;
    const needed = QUALIFICATION_RANK[rules.qualification] ?? 0;

    if (mine === undefined) {
      missingInfo = true;
      reasons.push(`Needs ${rules.qualification}; add your qualification`);
    } else if (mine >= needed) {
      reasons.push(`${rules.qualification} requirement met`);
    } else if (profile.final_year && needed - mine <= 1) {
      missingInfo = true;
      reasons.push(`Needs ${rules.qualification}; check if final-year students can apply`);
    } else {
      failed = true;
      reasons.push(`Needs ${rules.qualification}`);
    }
  }

  // Experience (private jobs)
  if (rules.exp_min != null || rules.exp_max != null) {
    const years = profile.experience_years;
    if (years == null) {
      missingInfo = true;
      reasons.push('Add your experience');
    } else if (rules.exp_min != null && years < rules.exp_min) {
      failed = true;
      reasons.push(`Needs ${rules.exp_min}+ years`);
    } else if (rules.exp_max != null && years > rules.exp_max + 1) {
      failed = true;
      reasons.push(`Aimed at up to ${rules.exp_max} years`);
    } else {
      reasons.push('Experience fits');
    }
  }

  if (rules.note) reasons.push(rules.note);

  if (reasons.length === 0) {
    return { state: 'unknown', reasons: ['No eligibility details yet: read the official notice'] };
  }
  if (failed) return { state: 'not_eligible', reasons };
  if (missingInfo) return { state: 'unknown', reasons };

  // Qualification matched, but we don't know the age limits yet.
  const ageKnown = rules.age_min != null || rules.age_max != null;
  if (!ageKnown && rules.qualification) {
    return { state: 'unknown', reasons: [...reasons, 'Age limits not recorded yet'] };
  }
  return { state: 'eligible', reasons };
}
