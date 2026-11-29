'use client';

import { useState, type FormEvent } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { useAction } from '@/hooks/use-action';
import { formatDate } from '@/lib/dates';
import type { ErrorEntry } from '@/types';
import { addMistake, deleteMistake, restoreMistake, setMistakeFixed } from '../actions';
import { MISTAKE_REASONS, type MistakeDraft } from '../types';

type Props = {
  tracks: { id: string; label: string }[];
  subjects: string[];
  mistakes: ErrorEntry[];
};

/** Log of questions you got wrong, and the rule to remember for each. */
export function ErrorLog({ tracks, subjects, mistakes }: Props) {
  const toast = useToast();
  const { run, pending } = useAction();
  const [showFixed, setShowFixed] = useState(false);
  const [draft, setDraft] = useState<MistakeDraft>({
    trackId: tracks[0]?.id ?? '',
    subject: '',
    topic: '',
    reason: MISTAKE_REASONS[0],
    rule: '',
  });
  const set = <K extends keyof MistakeDraft>(key: K, value: MistakeDraft[K]) =>
    setDraft({ ...draft, [key]: value });
  const visible = mistakes.filter((m) => showFixed || !m.resolved);

  function add(event: FormEvent) {
    event.preventDefault();
    run(async () => {
      const result = await addMistake(draft);
      if (result.error) return toast(result.error);
      setDraft({ ...draft, topic: '', rule: '' });
      toast('Mistake logged');
    });
  }

  function toggleFixed(mistake: ErrorEntry, fixed: boolean) {
    run(async () => {
      await setMistakeFixed(mistake.id, fixed);
      if (fixed) toast('Marked as fixed');
    });
  }

  function remove(mistake: ErrorEntry) {
    run(async () => {
      const result = await deleteMistake(mistake.id);
      if (result.error || !result.deleted) return toast(result.error ?? "Couldn't delete");
      const deleted = result.deleted;
      toast('Mistake deleted', {
        action: 'Undo',
        onAction: () =>
          run(async () => {
            await restoreMistake(deleted);
          }),
      });
    });
  }

  return (
    <section className="card">
      <div className="card-head">
        <h2>Error log</h2>
        <label className="check small">
          <input
            type="checkbox"
            checked={showFixed}
            onChange={(e) => setShowFixed(e.target.checked)}
          />{' '}
          Show fixed
        </label>
      </div>

      <form className="form-grid mb-md" onSubmit={add}>
        {tracks.length > 1 && (
          <label className="field">
            Track
            <select value={draft.trackId} onChange={(e) => set('trackId', e.target.value)}>
              {tracks.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="field">
          Subject
          <input
            list="subjects"
            value={draft.subject}
            onChange={(e) => set('subject', e.target.value)}
            placeholder="Quant, English…"
          />
          <datalist id="subjects">
            {subjects.map((subject) => (
              <option key={subject} value={subject} />
            ))}
          </datalist>
        </label>
        <label className="field">
          Topic
          <input
            required
            value={draft.topic}
            onChange={(e) => set('topic', e.target.value)}
            placeholder="e.g. Trains"
          />
        </label>
        <label className="field">
          What went wrong
          <select value={draft.reason} onChange={(e) => set('reason', e.target.value)}>
            {MISTAKE_REASONS.map((reason) => (
              <option key={reason}>{reason}</option>
            ))}
          </select>
        </label>
        <label className="field wide">
          The rule or shortcut to remember
          <input
            value={draft.rule}
            onChange={(e) => set('rule', e.target.value)}
            placeholder="Relative speed in opposite directions = sum of speeds"
          />
        </label>
        <div className="wide">
          <button className="primary" type="submit" disabled={pending}>
            <Icon name="plus" /> Add mistake
          </button>
        </div>
      </form>

      {visible.length === 0 ? (
        <EmptyState title="No open mistakes">
          Add the questions you got wrong in your last mock.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fixed</th>
                <th>Date</th>
                <th>Subject</th>
                <th>Topic</th>
                <th>Type</th>
                <th>Rule to remember</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.map((mistake) => (
                <tr key={mistake.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={mistake.resolved}
                      onChange={(e) => toggleFixed(mistake, e.target.checked)}
                      aria-label={`Mark ${mistake.topic_text} fixed`}
                    />
                  </td>
                  <td className="mono small">
                    {formatDate(mistake.created_at.slice(0, 10), {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </td>
                  <td className="small">{mistake.subject ?? '—'}</td>
                  <td>
                    <strong>{mistake.topic_text}</strong>
                  </td>
                  <td>{mistake.reason && <span className="badge">{mistake.reason}</span>}</td>
                  <td className="small">{mistake.rule_to_remember}</td>
                  <td>
                    <button
                      type="button"
                      className="small ghost icon-btn danger"
                      onClick={() => remove(mistake)}
                      aria-label="Delete"
                      title="Delete"
                    >
                      <Icon name="trash" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
