import {
  QUALIFICATIONS,
  RESERVATION_CATEGORIES,
  type Qualification,
  type ReservationCategory,
} from '@/types';
import type { WizardState } from '../../types';

type About = WizardState['about'];
type Props = {
  about: About;
  askGovernmentDetails: boolean;
  askWorkDetails: boolean;
  onChange: <K extends keyof About>(key: K, value: About[K]) => void;
};

/** Only asks what the chosen tracks need: age/category for exams, experience/skills for jobs. */
export function AboutStep({ about, askGovernmentDetails, askWorkDetails, onChange }: Props) {
  return (
    <>
      <h1>About you</h1>
      <p className="sub">
        Used only to check eligibility and match openings. It stays in your private profile.
      </p>

      <div className="form-grid mt-lg">
        <label className="field wide">
          Name
          <input
            value={about.name}
            onChange={(e) => onChange('name', e.target.value)}
            autoComplete="name"
          />
        </label>

        {askGovernmentDetails && (
          <>
            <label className="field">
              Date of birth
              <input
                type="date"
                value={about.dob}
                onChange={(e) => onChange('dob', e.target.value)}
              />
            </label>
            <label className="field">
              Category
              <select
                value={about.reservationCategory}
                onChange={(e) =>
                  onChange('reservationCategory', e.target.value as ReservationCategory)
                }
              >
                {RESERVATION_CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Home state
              <input
                value={about.homeState}
                onChange={(e) => onChange('homeState', e.target.value)}
                placeholder="For state exams"
              />
            </label>
            <label className="check align-end">
              <input
                type="checkbox"
                checked={about.pwbd}
                onChange={(e) => onChange('pwbd', e.target.checked)}
              />{' '}
              PwBD
            </label>
          </>
        )}

        <div className="form-section">Education</div>
        <label className="field">
          Highest qualification
          <select
            value={about.qualification}
            onChange={(e) => onChange('qualification', e.target.value as Qualification | '')}
          >
            <option value="">—</option>
            {QUALIFICATIONS.map((qualification) => (
              <option key={qualification}>{qualification}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Degree / stream
          <input
            value={about.degree}
            onChange={(e) => onChange('degree', e.target.value)}
            placeholder="B.Com, B.Tech CSE…"
          />
        </label>
        <label className="field">
          Year of passing
          <input
            type="number"
            value={about.passingYear}
            onChange={(e) => onChange('passingYear', e.target.value)}
          />
        </label>
        <label className="check align-end">
          <input
            type="checkbox"
            checked={about.finalYear}
            onChange={(e) => onChange('finalYear', e.target.checked)}
          />
          In final year
        </label>

        {askWorkDetails && (
          <>
            <div className="form-section">Work</div>
            <label className="field">
              Experience (years)
              <input
                type="number"
                min={0}
                step={0.5}
                value={about.experienceYears}
                onChange={(e) => onChange('experienceYears', e.target.value)}
              />
            </label>
            <label className="field">
              Expected salary
              <input
                value={about.expectedSalary}
                onChange={(e) => onChange('expectedSalary', e.target.value)}
                placeholder="₹6 LPA"
              />
            </label>
            <label className="field wide">
              Skills (comma separated)
              <input
                value={about.skills}
                onChange={(e) => onChange('skills', e.target.value)}
                placeholder="Excel, SQL, Python, Communication"
              />
            </label>
            <label className="field wide">
              Preferred locations
              <input
                value={about.locations}
                onChange={(e) => onChange('locations', e.target.value)}
                placeholder="Delhi NCR, Bengaluru, Remote"
              />
            </label>
          </>
        )}
      </div>
    </>
  );
}
