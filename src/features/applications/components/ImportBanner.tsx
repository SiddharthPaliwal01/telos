import { Icon } from '@/components/ui/Icon';

/** Offers to copy data over from the original local Career Hub. */
export function ImportBanner({ onImport, busy }: { onImport: () => void; busy: boolean }) {
  return (
    <div className="card callout">
      <span className="avatar tone-4">
        <Icon name="inbox" />
      </span>
      <div className="grow">
        <strong>Bring over your old Career Hub data</strong>
        <p className="small muted m-0">
          Copies your applications, mocks and error log from the original app in{' '}
          <code>career-hub/data</code>.
        </p>
      </div>
      <button type="button" onClick={onImport} disabled={busy}>
        Import
      </button>
    </div>
  );
}
