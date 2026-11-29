import { formatDate } from '@/lib/dates';
import { EmptyState } from './EmptyState';

type Point = { date: string; label: string; percent: number };

// Chart area in SVG units; it scales to fit its container.
const WIDTH = 440;
const HEIGHT = 220;
const PADDING = { left: 34, right: 16, top: 22, bottom: 26 };
const GRID_LINES = [0, 25, 50, 75, 100];

/** Animated line chart of percentages over time (e.g. mock scores). */
export function LineChart({ points }: { points: Point[] }) {
  if (points.length < 2) {
    return (
      <EmptyState title="Your trend appears after two mocks">
        Log another mock to see how your score moves.
      </EmptyState>
    );
  }

  const x = (index: number) =>
    PADDING.left + (index * (WIDTH - PADDING.left - PADDING.right)) / (points.length - 1);
  const y = (percent: number) =>
    PADDING.top + (1 - percent / 100) * (HEIGHT - PADDING.top - PADDING.bottom);

  const line = points
    .map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.percent).toFixed(1)}`)
    .join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;
  const labelEvery = Math.ceil(points.length / 6);
  const last = points[points.length - 1];

  return (
    <div className="chart">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Score trend, latest ${last.percent}%`}
      >
        <defs>
          <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="area-stop-top" />
            <stop offset="1" className="area-stop-bottom" />
          </linearGradient>
        </defs>

        {GRID_LINES.map((value) => (
          <g key={value}>
            <line
              className="grid-line"
              x1={PADDING.left}
              x2={WIDTH - PADDING.right}
              y1={y(value)}
              y2={y(value)}
            />
            <text className="axis" x={PADDING.left - 8} y={y(value) + 3} textAnchor="end">
              {value}
            </text>
          </g>
        ))}

        <path className="area" d={area} />
        <path className="line" d={line} pathLength={1} />

        {points.map((point, i) => (
          <circle
            key={i}
            className="dot"
            cx={x(i)}
            cy={y(point.percent)}
            r={4.5}
            style={{ animationDelay: `${0.3 + i * 0.08}s` }}
          >
            <title>{`${point.label}: ${point.percent}%`}</title>
          </circle>
        ))}

        {points.map(
          (point, i) =>
            (i % labelEvery === 0 || i === points.length - 1) && (
              <text key={`label-${i}`} className="axis" x={x(i)} y={HEIGHT - 6} textAnchor="middle">
                {formatDate(point.date, { day: 'numeric', month: 'short' })}
              </text>
            ),
        )}

        <text className="label" x={x(points.length - 1)} y={y(last.percent) - 12} textAnchor="end">
          {last.percent}%
        </text>
      </svg>
    </div>
  );
}
