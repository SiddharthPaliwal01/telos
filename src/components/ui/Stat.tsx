import type { ReactNode } from 'react';
import { Icon } from './Icon';

type Props = {
  label: string;
  value: ReactNode;
  suffix?: string;
  icon?: string;
  tone?: 'good' | 'warn' | 'info';
};

/** A small number tile, like "Mocks taken: 12". */
export function Stat({ label, value, suffix = '', icon, tone }: Props) {
  return (
    <div className="stat" data-tone={tone}>
      <div className="stat-top">
        <span className="label">{label}</span>
        {icon && (
          <span className="stat-ico">
            <Icon name={icon} />
          </span>
        )}
      </div>
      <div className="value">
        {value}
        {suffix}
      </div>
    </div>
  );
}
