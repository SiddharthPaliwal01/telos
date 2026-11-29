import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';

/** Logo + app name, linking home. */
export function Brand({
  title = 'Career Hub',
  href = '/dashboard',
}: {
  title?: ReactNode;
  href?: string;
}) {
  return (
    <Link className="brand" href={href} aria-label="Career Hub home">
      <span className="brand-mark">
        <Icon name="briefcase" />
      </span>
      <span className="brand-text">
        <strong>{title}</strong>
        <small>study · apply · repeat</small>
      </span>
    </Link>
  );
}
