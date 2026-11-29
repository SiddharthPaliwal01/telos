import type { ReactNode } from 'react';
import { reveal } from './reveal';

type Props = {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
};

/** The heading block at the top of every page. */
export function PageHead({ eyebrow, title, description, actions }: Props) {
  return (
    <header {...reveal(0, 'page-head')}>
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="sub">{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}
