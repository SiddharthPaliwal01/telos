import { Ring } from '@/components/ui/Ring';
import { reveal } from '@/components/ui/reveal';

const PHASES = [
  { name: 'Sign-in, onboarding & tracks', done: true },
  { name: 'Opportunities, tracker & calendar', done: true },
  { name: 'Prepare, practice & progress', done: true },
  { name: 'Automatic job feed & research (needs API key)', done: false },
];

/** Where the personal edition is in the build plan. */
export function BuildProgress({ index }: { index: number }) {
  const done = PHASES.filter((phase) => phase.done).length;
  return (
    <section {...reveal(index, 'card')}>
      <div className="card-head">
        <h2>Build progress</h2>
        <span className="small muted">Personal edition</span>
      </div>
      <div className="ring-row">
        <Ring value={done / PHASES.length} label={`${done}/${PHASES.length}`} sub="phases" />
        <ul className="list grow">
          {PHASES.map((phase) => (
            <li key={phase.name}>
              <span>{phase.name}</span>
              {phase.done ? (
                <span className="badge good dot">Done</span>
              ) : (
                <span className="badge">Next</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
