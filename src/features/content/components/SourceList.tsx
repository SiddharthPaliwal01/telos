import type { Source } from '@/types';

/** Numbered list of where the facts came from, with the supporting quote. */
export function SourceList({ sources }: { sources: Source[] }) {
  return (
    <ol className="sources">
      {sources.map((source) => (
        <li key={source.url}>
          <a href={source.url} target="_blank" rel="noopener noreferrer">
            {source.title}
          </a>{' '}
          <span className="muted small">{new URL(source.url).hostname}</span>
          {source.quote && <q>{source.quote}</q>}
        </li>
      ))}
    </ol>
  );
}
