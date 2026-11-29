'use client';

import { Avatar } from '@/components/ui/Avatar';
import { DueBadge, SectorBadge, StatusBadge } from '@/components/ui/badges';
import { Icon } from '@/components/ui/Icon';
import { formatDate } from '@/lib/dates';
import { STATUSES, isClosed, notAppliedYet } from '@/lib/status';
import type { Application } from '@/types';

type Props = {
  app: Application;
  onStatusChange: (status: string) => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function ApplicationCard({ app, onStatusChange, onEdit, onDelete }: Props) {
  const isGovernment = app.kind === 'government';
  const examWord = isGovernment ? 'Exam' : 'Interview';

  return (
    <article className="job">
      <Avatar text={app.org || app.title} />

      <div>
        <div className="title">{app.title}</div>
        <div className="meta">
          {app.org && <strong>{app.org}</strong>}
          {app.location && <MetaItem icon="pin">{app.location}</MetaItem>}
          {app.details?.vacancies && (
            <MetaItem icon="users">{app.details.vacancies} posts</MetaItem>
          )}
          {app.details?.salary && <MetaItem icon="rupee">{app.details.salary}</MetaItem>}
          {app.apply_by && <MetaItem icon="clock">Apply by {formatDate(app.apply_by)}</MetaItem>}
          {app.exam_or_interview_on && (
            <MetaItem icon="calendar">
              {examWord} {formatDate(app.exam_or_interview_on)}
            </MetaItem>
          )}
          {app.applied_on && <MetaItem icon="flag">Applied {formatDate(app.applied_on)}</MetaItem>}
        </div>
        <div className="badges">
          <SectorBadge government={isGovernment} />
          <StatusBadge status={app.status} />
          {!isClosed(app.status) &&
            (notAppliedYet(app.status) ? (
              <DueBadge date={app.apply_by} label="Apply" />
            ) : (
              <DueBadge date={app.exam_or_interview_on} label={examWord} />
            ))}
        </div>
      </div>

      <div className="side">
        <select
          className="status-select"
          value={app.status}
          onChange={(event) => onStatusChange(event.target.value)}
          aria-label={`Status for ${app.title}`}
        >
          {STATUSES[app.kind].map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
        <div className="row gap-xs">
          {app.link && (
            <a className="btn small" href={app.link} target="_blank" rel="noopener">
              <Icon name="external" /> Open
            </a>
          )}
          <button type="button" className="small" onClick={onEdit}>
            <Icon name="edit" /> Edit
          </button>
          <button
            type="button"
            className="small ghost icon-btn danger"
            onClick={onDelete}
            aria-label={`Delete ${app.title}`}
            title="Delete"
          >
            <Icon name="trash" />
          </button>
        </div>
      </div>

      {app.notes && <div className="notes">{app.notes}</div>}
    </article>
  );
}

function MetaItem({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <span>
      <Icon name={icon} />
      {children}
    </span>
  );
}
