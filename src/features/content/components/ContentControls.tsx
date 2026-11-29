'use client';

import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { useAction } from '@/hooks/use-action';
import type { ContentUnit } from '@/types';
import { deleteContent, restoreContent, setContentStatus } from '../actions';

/** "Mark reviewed" and "Delete" (with Undo) for one note or question. */
export function ContentControls({ unit }: { unit: ContentUnit }) {
  const toast = useToast();
  const { run, pending } = useAction();
  const reviewed = unit.status === 'reviewed';
  const noun = unit.type === 'note' ? 'Note' : 'Question';

  function toggleReviewed() {
    run(async () => {
      const result = await setContentStatus(unit.id, reviewed ? 'draft' : 'reviewed');
      if (result.error) toast(`Couldn't save: ${result.error}`);
    });
  }

  function remove() {
    run(async () => {
      const result = await deleteContent(unit.id);
      if (result.error || !result.deleted) return toast(result.error ?? "Couldn't delete");
      const deleted = result.deleted;
      toast(`${noun} deleted`, {
        action: 'Undo',
        onAction: () =>
          run(async () => {
            await restoreContent(deleted);
          }),
      });
    });
  }

  return (
    <div className="row gap-sm">
      <button type="button" className="small" onClick={toggleReviewed} disabled={pending}>
        <Icon name="check" /> {reviewed ? 'Reviewed' : 'Mark reviewed'}
      </button>
      <button
        type="button"
        className="small ghost icon-btn danger"
        onClick={remove}
        disabled={pending}
        aria-label={`Delete ${noun.toLowerCase()}`}
        title="Delete"
      >
        <Icon name="trash" />
      </button>
    </div>
  );
}
