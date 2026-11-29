'use client';

import { Icon } from '@/components/ui/Icon';
import { STATUSES } from '@/lib/status';
import type { ApplicationKind } from '@/types';

export type Filters = {
  search: string;
  kind: 'all' | ApplicationKind;
  /** 'active', 'closed', 'all', or one exact status. */
  status: string;
};

const ALL_STATUSES = [...new Set([...STATUSES.government, ...STATUSES.private])];
const KIND_OPTIONS = [
  ['all', 'All'],
  ['government', 'Government'],
  ['private', 'Private'],
] as const;

type Props = { filters: Filters; onChange: (filters: Filters) => void; onAdd: () => void };

export function ApplicationFilters({ filters, onChange, onAdd }: Props) {
  return (
    <div className="toolbar" role="search">
      <div className="search">
        <Icon name="search" />
        <input
          type="search"
          placeholder="Search title, organisation, notes…"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          aria-label="Search applications"
        />
      </div>

      <div className="seg" role="group" aria-label="Type">
        {KIND_OPTIONS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={filters.kind === value ? 'on' : ''}
            aria-pressed={filters.kind === value}
            onClick={() => onChange({ ...filters, kind: value })}
          >
            {label}
          </button>
        ))}
      </div>

      <select
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
        aria-label="Status filter"
      >
        <option value="active">Active</option>
        <option value="closed">Closed</option>
        <option value="all">All statuses</option>
        <optgroup label="Status">
          {ALL_STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </optgroup>
      </select>

      <button type="button" className="primary" onClick={onAdd}>
        <Icon name="plus" /> Add
      </button>
    </div>
  );
}
