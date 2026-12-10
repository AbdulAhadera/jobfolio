/**
 * Skeleton.jsx - Shimmering placeholders shown while data loads for the first time.
 * Colors: --color-skeleton / --color-skeleton-shine, animation: --animate-shimmer (index.css).
 *  - <Skeleton className="h-4 w-32" />   any block
 *  - <SkeletonText lines={3} />          paragraph lines
 *  - <StatSkeleton />, <PanelSkeleton />, <TableRowsSkeleton />, <DetailSkeleton />  ready-made page parts
 */
export function Skeleton({ className = '', style }) {
  return (
    <span
      aria-hidden="true"
      style={style}
      className={`block rounded-sm bg-skeleton bg-linear-to-r from-skeleton via-skeleton-shine to-skeleton bg-[length:400%_100%] animate-shimmer ${className}`}
    />
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  const widths = ['w-full', 'w-11/12', 'w-4/5', 'w-2/3', 'w-3/4'];
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={`h-3 ${i === lines - 1 ? 'w-1/2' : widths[i % widths.length]}`} />
      ))}
    </div>
  );
}

// Same size as <StatCard />
export function StatSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-sm border border-line bg-surface p-4">
      <Skeleton className="size-10 shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-12" />
      </div>
    </div>
  );
}

// A list inside a panel: icon tile + two lines per row
export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="divide-y divide-line">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 py-3">
          <Skeleton className="size-8 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-3/5" />
            <Skeleton className="h-2.5 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Panel with a title bar and list rows
export function PanelSkeleton({ rows = 4, className = '' }) {
  return (
    <div className={`rounded-sm border border-line bg-surface ${className}`}>
      <div className="border-b border-line px-4 py-3">
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="px-4">
        <ListSkeleton rows={rows} />
      </div>
    </div>
  );
}

// Rows for <DataGrid /> while it loads
export function TableRowsSkeleton({ columns = 5, rows = 6 }) {
  const widths = ['w-3/4', 'w-1/2', 'w-2/3', 'w-1/3', 'w-3/5'];
  return Array.from({ length: rows }, (_, r) => (
    <tr key={r} className="border-b border-line">
      {Array.from({ length: columns }, (_, c) => (
        <td key={c} className="px-4 py-3.5">
          <Skeleton className={`h-3 ${widths[(r + c) % widths.length]}`} />
        </td>
      ))}
    </tr>
  ));
}

// Detail page: header block + stepper + two columns
export function DetailSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="rounded-sm border border-line bg-surface p-5">
        <Skeleton className="mb-3 h-3 w-24" />
        <Skeleton className="mb-2 h-6 w-72 max-w-full" />
        <Skeleton className="mb-6 h-3 w-48" />
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-1.5" />)}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-sm border border-line bg-surface p-5 lg:col-span-2">
          <SkeletonText lines={6} />
        </div>
        <PanelSkeleton rows={3} />
      </div>
    </div>
  );
}
