import type { ContentStatus } from '@/types';

/** "Draft" until you've checked it against its sources, then "Reviewed". */
export function ContentStatusBadge({ status }: { status: ContentStatus }) {
  return status === 'reviewed' ? (
    <span className="badge good dot">Reviewed</span>
  ) : (
    <span className="badge warn dot" title="Not checked yet: verify it against the sources">
      Draft
    </span>
  );
}
