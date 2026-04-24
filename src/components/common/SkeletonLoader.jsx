export function SkeletonCard() {
  return (
    <div className="card-base p-4 pl-5">
      <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-card skeleton" />
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full skeleton" />
        <div className="w-16 h-4 skeleton" />
      </div>
      <div className="w-3/4 h-5 skeleton mb-2" />
      <div className="w-1/2 h-3 skeleton mb-3" />
      <div className="w-full h-1.5 skeleton rounded-full mb-3" />
      <div className="flex items-center justify-between">
        <div className="w-16 h-6 skeleton rounded-full" />
        <div className="w-24 h-8 skeleton rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonLine({ width = 'w-full', height = 'h-4', className = '' }) {
  return <div className={`skeleton ${width} ${height} ${className}`} />;
}

export function SkeletonAvatar({ size = 'w-10 h-10' }) {
  return <div className={`skeleton rounded-full ${size}`} />;
}

export function SkeletonTable({ rows = 5, cols = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="flex-1 h-4 skeleton" />
          ))}
        </div>
      ))}
    </div>
  );
}
