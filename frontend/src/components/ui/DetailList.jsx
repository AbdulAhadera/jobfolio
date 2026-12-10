/**
 * DetailList.jsx - Read-only "label: value" rows. items: [{ label, value, icon? }]
 * columns={2} puts two pairs per row on wide screens.
 */
export default function DetailList({ items, columns = 1 }) {
  return (
    <dl className={`grid gap-x-6 text-sm ${columns === 2 ? 'sm:grid-cols-2' : ''}`}>
      {items.map((item) => (
        <div key={item.label} className="flex items-start gap-3 border-b border-line py-2.5 last:border-b-0">
          <dt className="flex w-32 shrink-0 items-center gap-1.5 text-muted">
            {item.icon && <item.icon size={15} className="shrink-0 text-subtle" />}
            {item.label}
          </dt>
          <dd className="min-w-0 flex-1 break-words font-medium">{item.value ?? '-'}</dd>
        </div>
      ))}
    </dl>
  );
}
