import { STATUSES } from '@/lib/status';
import type { Application, ApplicationKind } from '@/types';

/** How many applications are at each status, as small bars. */
export function PipelineBars({
  applications,
  kind,
}: {
  applications: Application[];
  kind: ApplicationKind;
}) {
  const rows = STATUSES[kind].map((status) => ({
    status,
    count: applications.filter((app) => app.kind === kind && app.status === status).length,
  }));
  const largest = Math.max(1, ...rows.map((row) => row.count));

  return (
    <div className="pipe">
      {rows.map(({ status, count }) => (
        <div key={status} className={`pipe-row ${count ? '' : 'zero'}`}>
          <span>{status}</span>
          <div className="bar">
            <span style={{ width: `${(count / largest) * 100}%` }} />
          </div>
          <strong>{count}</strong>
        </div>
      ))}
    </div>
  );
}
