import { Markdown } from '@/components/ui/Markdown';
import type { ContentUnit } from '@/types';
import { ContentControls } from './ContentControls';
import { ContentStatusBadge } from './ContentStatusBadge';
import { SourceList } from './SourceList';

type Note = Extract<ContentUnit, { type: 'note' }>;

/** One study note: the text, then the sources it was written from. */
export function NoteCard({ note }: { note: Note }) {
  return (
    <article className="card">
      <div className="card-head">
        <h2>{note.title}</h2>
        <ContentStatusBadge status={note.status} />
      </div>
      <Markdown>{note.body.markdown}</Markdown>

      <details className="mt-md">
        <summary className="small muted">Sources ({note.sources.length})</summary>
        <SourceList sources={note.sources} />
      </details>

      <div className="mt-md">
        <ContentControls unit={note} />
      </div>
    </article>
  );
}
