'use client';

import { useState } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { useAction } from '@/hooks/use-action';
import { formatDate, todayISO } from '@/lib/dates';
import type { MockResult } from '@/types';
import { addMock, deleteMock, restoreMock } from '../actions';
import type { MockDraft } from '../types';
import { MockForm, sectionsFor, type TrackOption } from './MockForm';

function newDraft(tracks: TrackOption[]): MockDraft {
  const trackId = tracks[0]?.id ?? '';
  return {
    trackId,
    takenOn: todayISO(),
    name: '',
    platform: '',
    ...sectionsFor(tracks, trackId),
    total: '',
    maxTotal: '',
    percentile: '',
    weakAreas: '',
  };
}

/** Table of logged mocks, with a dialog to add one. */
export function MockLog({ tracks, mocks }: { tracks: TrackOption[]; mocks: MockResult[] }) {
  const toast = useToast();
  const { run, pending } = useAction();
  const [draft, setDraft] = useState<MockDraft | null>(null);
  const [formError, setFormError] = useState('');
  const trackName = new Map(tracks.map((t) => [t.id, t.label]));

  function openForm() {
    setFormError('');
    setDraft(newDraft(tracks));
  }

  function save() {
    if (!draft) return;
    run(async () => {
      const result = await addMock(draft);
      if (result.error) return setFormError(result.error);
      setDraft(null);
      toast('Mock saved');
    });
  }

  function remove(mock: MockResult) {
    run(async () => {
      const result = await deleteMock(mock.id);
      if (result.error || !result.deleted) return toast(result.error ?? "Couldn't delete");
      const deleted = result.deleted;
      toast(`Deleted ${mock.name}`, {
        action: 'Undo',
        onAction: () =>
          run(async () => {
            await restoreMock(deleted);
          }),
      });
    });
  }

  return (
    <section className="card">
      <div className="card-head">
        <h2>Mock log</h2>
        <button type="button" className="primary small" onClick={openForm}>
          <Icon name="plus" /> Log a mock
        </button>
      </div>

      {mocks.length === 0 ? (
        <EmptyState
          title="No mocks yet"
          action={
            <button type="button" className="primary" onClick={openForm}>
              <Icon name="plus" /> Log your first mock
            </button>
          }
        >
          Log every mock right after you take it. Scores after negative marking.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Mock</th>
                <th>Track · stage</th>
                <th className="num">Score</th>
                <th className="num">%</th>
                <th className="num">%ile</th>
                <th>Weak areas</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {[...mocks].reverse().map((mock) => (
                <tr key={mock.id}>
                  <td className="mono small">
                    {formatDate(mock.taken_on, { day: 'numeric', month: 'short' })}
                  </td>
                  <td>
                    <strong>{mock.name}</strong>
                    {mock.platform && <div className="small muted">{mock.platform}</div>}
                  </td>
                  <td className="small">
                    {[mock.track_id && trackName.get(mock.track_id), mock.stage]
                      .filter(Boolean)
                      .join(' · ') || '—'}
                  </td>
                  <td className="num">
                    <strong>{mock.total ?? '—'}</strong>
                    <span className="muted">/{mock.max_total ?? '—'}</span>
                  </td>
                  <td className="num">{percentOf(mock)}</td>
                  <td className="num">{mock.percentile ?? '—'}</td>
                  <td className="small">{mock.weak_areas}</td>
                  <td>
                    <button
                      type="button"
                      className="small ghost icon-btn danger"
                      onClick={() => remove(mock)}
                      aria-label={`Delete ${mock.name}`}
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

      <Modal
        open={draft !== null}
        title="Log a mock test"
        onClose={() => setDraft(null)}
        footer={
          <>
            {formError && <span className="form-error push-left">{formError}</span>}
            <button type="button" onClick={() => setDraft(null)}>
              Cancel
            </button>
            <button type="button" className="primary" onClick={save} disabled={pending}>
              {pending ? 'Saving…' : 'Save mock'}
            </button>
          </>
        }
      >
        {draft && <MockForm draft={draft} tracks={tracks} onChange={setDraft} />}
      </Modal>
    </section>
  );
}

function percentOf(mock: MockResult): string {
  if (!mock.max_total) return '—';
  return `${Math.round(((mock.total ?? 0) / mock.max_total) * 100)}%`;
}
