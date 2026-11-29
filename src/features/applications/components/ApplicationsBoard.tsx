'use client';

import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { useAction } from '@/hooks/use-action';
import { isClosed, notAppliedYet } from '@/lib/status';
import type { Application } from '@/types';
import {
  deleteApplication,
  importFromOldApp,
  restoreApplication,
  saveApplication,
  updateStatus,
} from '../actions';
import { draftFrom, emptyDraft, type ApplicationDraft } from '../draft';
import { ApplicationCard } from './ApplicationCard';
import { ApplicationFilters, type Filters } from './ApplicationFilters';
import { ApplicationForm } from './ApplicationForm';
import { ImportBanner } from './ImportBanner';

type Props = {
  applications: Application[];
  tracks: { id: string; label: string }[];
  canImport: boolean;
};

export function ApplicationsBoard({ applications, tracks, canImport }: Props) {
  const toast = useToast();
  const { run, pending } = useAction();
  const [filters, setFilters] = useState<Filters>({ search: '', kind: 'all', status: 'active' });
  const [draft, setDraft] = useState<ApplicationDraft | null>(null);
  const [formError, setFormError] = useState('');

  const visible = useMemo(() => filterAndSort(applications, filters), [applications, filters]);

  function openForm(initial: ApplicationDraft) {
    setFormError('');
    setDraft(initial);
  }

  function save() {
    if (!draft) return;
    run(async () => {
      const result = await saveApplication(draft);
      if (result.error) return setFormError(result.error);
      toast(draft.id ? 'Changes saved' : 'Added to your applications');
      setDraft(null);
    });
  }

  function changeStatus(app: Application, status: string) {
    run(async () => {
      const result = await updateStatus(app.id, status);
      toast(result.error ?? `Moved to ${status}`);
    });
  }

  function remove(app: Application) {
    run(async () => {
      const result = await deleteApplication(app.id);
      if (result.error || !result.deleted) return toast(`Couldn't delete: ${result.error}`);
      const deleted = result.deleted;
      toast(`Deleted “${app.title}”`, {
        action: 'Undo',
        onAction: () =>
          run(async () => {
            await restoreApplication(deleted);
          }),
      });
    });
  }

  function importOldData() {
    run(async () => {
      const result = await importFromOldApp();
      if (result.error) return toast(result.error);
      toast(
        `Imported ${result.applications} applications, ${result.mocks} mocks, ${result.mistakes} mistakes`,
      );
    });
  }

  return (
    <>
      <ApplicationFilters
        filters={filters}
        onChange={setFilters}
        onAdd={() => openForm(emptyDraft())}
      />
      {canImport && <ImportBanner onImport={importOldData} busy={pending} />}

      {applications.length > 0 && (
        <p className="small muted list-count">
          Showing {visible.length} of {applications.length}
        </p>
      )}

      <div className="job-list">
        {visible.map((app) => (
          <ApplicationCard
            key={app.id}
            app={app}
            onStatusChange={(status) => changeStatus(app, status)}
            onEdit={() => openForm(draftFrom(app))}
            onDelete={() => remove(app)}
          />
        ))}
        {visible.length === 0 && applications.length > 0 && (
          <EmptyState title="Nothing matches these filters">
            Try “All statuses”, or clear the search.
          </EmptyState>
        )}
        {applications.length === 0 && (
          <EmptyState
            title="No applications yet"
            action={
              <button type="button" className="primary" onClick={() => openForm(emptyDraft())}>
                <Icon name="plus" /> Add one
              </button>
            }
          >
            Track anything you&apos;re applying for, or press “Track” on an opening in
            Opportunities.
          </EmptyState>
        )}
      </div>

      <Modal
        open={draft !== null}
        title={draft?.id ? 'Edit application' : 'Add an application'}
        onClose={() => setDraft(null)}
        footer={
          <>
            {formError && <span className="form-error push-left">{formError}</span>}
            <button type="button" onClick={() => setDraft(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="primary"
              onClick={save}
              disabled={pending || !draft?.title.trim()}
            >
              {pending ? 'Saving…' : draft?.id ? 'Save changes' : 'Add'}
            </button>
          </>
        }
      >
        {draft && <ApplicationForm draft={draft} tracks={tracks} onChange={setDraft} />}
      </Modal>
    </>
  );
}

/** Applies the filters, then sorts by the next date that matters for each application. */
function filterAndSort(applications: Application[], filters: Filters): Application[] {
  const search = filters.search.toLowerCase();
  const nextDate = (app: Application) =>
    (notAppliedYet(app.status) ? app.apply_by : app.exam_or_interview_on) ?? '9999-12-31';

  const matchesStatus = (app: Application) => {
    if (filters.status === 'active') return !isClosed(app.status);
    if (filters.status === 'closed') return isClosed(app.status);
    if (filters.status === 'all') return true;
    return app.status === filters.status;
  };

  return applications
    .filter((app) => filters.kind === 'all' || app.kind === filters.kind)
    .filter(matchesStatus)
    .filter(
      (app) =>
        !search ||
        [app.title, app.org, app.location, app.notes].join(' ').toLowerCase().includes(search),
    )
    .sort((a, b) => nextDate(a).localeCompare(nextDate(b)));
}
