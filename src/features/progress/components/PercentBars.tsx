/** A list of labelled percentage bars. */
export function PercentBars({ items }: { items: { label: string; percent: number }[] }) {
  return (
    <div className="stack gap-md">
      {items.map(({ label, percent }) => (
        <div key={label}>
          <div className="spread small">
            <span>{label}</span>
            <strong className="mono">{percent}%</strong>
          </div>
          <div className="bar mt-xs">
            <span style={{ width: `${Math.max(0, percent)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
