import { trackLabel } from '@/features/tracks/labels';
import type { Track } from '@/types';

type Props = {
  tracks: Track[];
  categoryName: (categoryId: string) => string | undefined;
  dates: Record<string, string>;
  onChange: (trackId: string, date: string) => void;
};

export function DatesStep({ tracks, categoryName, dates, onChange }: Props) {
  return (
    <>
      <h1>When are you aiming for?</h1>
      <p className="sub">
        For exams, the expected exam date. For jobs, when you want to be hired by. Leave blank if
        you&apos;re not sure; this shapes your study plan.
      </p>
      <div className="stack gap-sm mt-lg">
        {tracks.map((track, index) => (
          <div key={track.id} className="card spread compact">
            <div>
              <strong>{trackLabel(track)}</strong>
              <div className="small muted">
                {index === 0 && 'Main track · '}
                {categoryName(track.category_id)} · {track.kind === 'exam' ? 'Exam' : 'Role'}
              </div>
            </div>
            <label className="field date-field">
              {track.kind === 'exam' ? 'Exam date' : 'Hired by'}
              <input
                type="date"
                value={dates[track.id] ?? ''}
                onChange={(e) => onChange(track.id, e.target.value)}
              />
            </label>
          </div>
        ))}
      </div>
    </>
  );
}
