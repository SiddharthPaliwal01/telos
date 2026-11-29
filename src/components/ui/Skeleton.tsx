/** Shimmering placeholder shown while a page's data loads. */
export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card loading-block" aria-busy="true" aria-label="Loading">
      <div className="skeleton h" />
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="skeleton" style={{ width: `${90 - i * 12}%` }} />
      ))}
    </div>
  );
}
