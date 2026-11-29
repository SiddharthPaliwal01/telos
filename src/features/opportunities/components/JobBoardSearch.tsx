'use client';

import { useState } from 'react';
import { JOB_BOARDS, type JobSearch } from '../job-boards';
import { LinkTile } from './LinkTile';

type Props = { roles: string[]; locations: string[]; experience: number | null };

/** One search form → ready-made search links for every major job board. */
export function JobBoardSearch({ roles, locations, experience }: Props) {
  const [search, setSearch] = useState<JobSearch>({
    role: roles[0] ?? '',
    location: locations[0] ?? '',
    experience: experience != null ? String(experience) : '',
    remoteOnly: false,
  });
  const set = <K extends keyof JobSearch>(key: K, value: JobSearch[K]) =>
    setSearch({ ...search, [key]: value });

  return (
    <>
      <div className="form-grid mb-md">
        <label className="field">
          Role
          {roles.length > 1 ? (
            <select value={search.role} onChange={(e) => set('role', e.target.value)}>
              {roles.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
          ) : (
            <input
              value={search.role}
              onChange={(e) => set('role', e.target.value)}
              placeholder="e.g. Data Analyst"
            />
          )}
        </label>
        <label className="field">
          Location
          <input
            value={search.location}
            onChange={(e) => set('location', e.target.value)}
            list="my-locations"
            placeholder="e.g. Bengaluru"
          />
          <datalist id="my-locations">
            {locations.map((location) => (
              <option key={location} value={location} />
            ))}
          </datalist>
        </label>
        <label className="field">
          Experience (years)
          <input
            type="number"
            min={0}
            value={search.experience}
            onChange={(e) => set('experience', e.target.value)}
          />
        </label>
        <label className="check align-end">
          <input
            type="checkbox"
            checked={search.remoteOnly}
            onChange={(e) => set('remoteOnly', e.target.checked)}
          />
          Remote only
        </label>
      </div>

      {search.role.trim() && (
        <div className="link-grid">
          {JOB_BOARDS.map((board) => (
            <LinkTile
              key={board.name}
              href={board.url(search)}
              title={board.name}
              note={board.note}
            />
          ))}
        </div>
      )}
    </>
  );
}
