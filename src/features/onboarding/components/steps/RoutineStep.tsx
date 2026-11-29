import type { StudyLanguage } from '@/types';

const MINUTE_OPTIONS = [30, 60, 90, 120, 180, 240];
const LANGUAGES: [StudyLanguage, string][] = [
  ['en', 'English'],
  ['hi', 'हिन्दी'],
  ['both', 'Both'],
];

const minutesLabel = (minutes: number) =>
  minutes < 60 ? `${minutes} min` : `${minutes / 60} hr${minutes > 60 ? 's' : ''}`;

type Props = {
  dailyMinutes: number;
  language: StudyLanguage;
  onMinutes: (minutes: number) => void;
  onLanguage: (language: StudyLanguage) => void;
};

export function RoutineStep({ dailyMinutes, language, onMinutes, onLanguage }: Props) {
  return (
    <>
      <h1>Your study routine</h1>
      <p className="sub">Your daily plan is built to fit this time.</p>

      <h3 className="mt-lg">Time per day</h3>
      <div className="chip-row">
        {MINUTE_OPTIONS.map((minutes) => (
          <button
            key={minutes}
            type="button"
            className="chip"
            aria-pressed={dailyMinutes === minutes}
            onClick={() => onMinutes(minutes)}
          >
            {minutesLabel(minutes)}
          </button>
        ))}
      </div>

      <h3 className="mt-lg">Study language</h3>
      <div className="chip-row">
        {LANGUAGES.map(([value, label]) => (
          <button
            key={value}
            type="button"
            className="chip"
            aria-pressed={language === value}
            onClick={() => onLanguage(value)}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
