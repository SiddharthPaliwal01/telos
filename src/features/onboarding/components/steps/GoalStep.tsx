import { Icon } from '@/components/ui/Icon';
import type { Goal } from '@/types';

const GOALS: { value: Goal; icon: string; title: string; description: string }[] = [
  {
    value: 'government',
    icon: 'flag',
    title: 'Government jobs',
    description: 'SSC, banking, railways, UPSC, defence and state exams',
  },
  {
    value: 'private',
    icon: 'briefcase',
    title: 'Private-sector jobs',
    description: 'Roles like data analyst, software engineer, sales or finance',
  },
  {
    value: 'both',
    icon: 'layers',
    title: 'Both',
    description: 'Prepare for exams while also applying to companies',
  },
];

export function GoalStep({
  goal,
  onChange,
}: {
  goal: Goal | null;
  onChange: (goal: Goal) => void;
}) {
  return (
    <>
      <h1>What are you aiming for?</h1>
      <p className="sub">
        This decides which jobs, exams and preparation you see. You can change it any time.
      </p>
      <div className="choice-grid mt-lg">
        {GOALS.map((option) => (
          <button
            key={option.value}
            type="button"
            className="choice"
            aria-pressed={goal === option.value}
            onClick={() => onChange(option.value)}
          >
            <span className="choice-ico">
              <Icon name={option.icon} />
            </span>
            <strong>{option.title}</strong>
            <span>{option.description}</span>
          </button>
        ))}
      </div>
    </>
  );
}
