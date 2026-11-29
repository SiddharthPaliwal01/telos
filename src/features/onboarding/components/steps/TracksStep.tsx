import { trackLabel } from '@/features/tracks/labels';
import type { Category, Goal, Track } from '@/types';

type Props = {
  goal: Goal | null;
  categories: Category[];
  tracks: Track[];
  picked: string[];
  onToggle: (trackId: string) => void;
};

export function TracksStep({ goal, categories, tracks, picked, onToggle }: Props) {
  const showSector = (sector: Category['sector']) =>
    sector === 'government' ? goal !== 'private' : goal !== 'government';

  return (
    <>
      <h1>Pick your tracks</h1>
      <p className="sub">
        Choose every exam or role you&apos;re working towards. Your first pick is treated as the
        main one.
      </p>

      <div className="mt-lg">
        {categories
          .filter((category) => showSector(category.sector))
          .map((category) => {
            const categoryTracks = tracks.filter((track) => track.category_id === category.id);
            if (categoryTracks.length === 0) return null;
            return (
              <div className="category-block" key={category.id}>
                <h3>
                  <span className={`badge ${category.sector === 'government' ? 'gov' : 'pvt'}`}>
                    {category.name}
                  </span>
                  {category.description && (
                    <span className="small muted normal-weight">{category.description}</span>
                  )}
                </h3>
                <div className="chip-row">
                  {categoryTracks.map((track) => {
                    const position = picked.indexOf(track.id);
                    return (
                      <button
                        key={track.id}
                        type="button"
                        className="chip"
                        aria-pressed={position >= 0}
                        onClick={() => onToggle(track.id)}
                        title={track.name}
                      >
                        {trackLabel(track)}
                        {position >= 0 && <small>#{position + 1}</small>}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
      </div>

      <p className="small muted mt-lg">
        {picked.length ? `${picked.length} selected` : 'Nothing selected yet'} · Don&apos;t see
        yours? It can be added to the catalogue later.
      </p>
    </>
  );
}
