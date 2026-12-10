/**
 * DataGrid.jsx - Data table: skeleton rows on first load, optional grouped rows, client-side paging.
 * Props:
 *  - columns: [{ key, header, render?: (row) => node, className?, align?: 'right' }]
 *  - rows, rowKey (unique field), onRowClick (row) => void
 *  - groupBy (row) => label, groupOrder [labels]   grouped view: "Pending (3)" headers that collapse
 *  - pageSize (default 10, ignored when grouped)
 *  - loading, emptyTitle, emptyHint, emptyIcon, emptyAction
 */
import { useEffect, useState } from 'react';
import { TbChevronDown, TbChevronLeft, TbChevronRight } from 'react-icons/tb';
import EmptyState from './EmptyState.jsx';
import { TableRowsSkeleton } from './Skeleton.jsx';

export default function DataGrid({
  columns, rows, rowKey, onRowClick, groupBy, groupOrder, pageSize = 10, loading,
  emptyTitle, emptyHint, emptyIcon, emptyAction,
}) {
  const [collapsed, setCollapsed] = useState([]);
  const [page, setPage] = useState(0);

  const paged = !groupBy && rows.length > pageSize;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  // Go back to a valid page when filters shrink the list
  useEffect(() => {
    if (page > pages - 1) setPage(0);
  }, [page, pages]);

  const visible = paged ? rows.slice(page * pageSize, page * pageSize + pageSize) : rows;
  const firstLoad = loading && rows.length === 0;

  const toggleGroup = (name) =>
    setCollapsed((list) => (list.includes(name) ? list.filter((n) => n !== name) : [...list, name]));

  // [{ name, items }]; one unnamed group when not grouped
  function buildGroups() {
    if (!groupBy) return [{ name: null, items: visible }];
    const map = {};
    rows.forEach((row) => {
      const name = groupBy(row);
      (map[name] = map[name] || []).push(row);
    });
    const names = groupOrder ? groupOrder.filter((n) => map[n]) : Object.keys(map);
    return names.map((name) => ({ name, items: map[name] }));
  }

  function renderRow(row) {
    return (
      <tr
        key={row[rowKey]}
        onClick={onRowClick ? () => onRowClick(row) : undefined}
        className={`border-b border-line last:border-b-0 transition-colors hover:bg-surface-alt ${onRowClick ? 'cursor-pointer' : ''}`}
      >
        {columns.map((col) => (
          <td key={col.key} className={`px-4 py-2.5 align-middle ${col.align === 'right' ? 'text-right' : ''} ${col.className || ''}`}>
            {col.render ? col.render(row) : row[col.key] ?? '-'}
          </td>
        ))}
      </tr>
    );
  }

  return (
    <div className="overflow-hidden rounded-sm border border-line bg-surface">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-alt">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`whitespace-nowrap px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-muted ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {firstLoad ? (
              <TableRowsSkeleton columns={columns.length} />
            ) : (
              buildGroups().map((group) => (
                <GroupRows
                  key={group.name ?? 'all'} group={group} colSpan={columns.length}
                  isCollapsed={collapsed.includes(group.name)} onToggle={() => toggleGroup(group.name)} renderRow={renderRow}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && rows.length === 0 && <EmptyState title={emptyTitle} hint={emptyHint} icon={emptyIcon} action={emptyAction} />}

      {!firstLoad && rows.length > 0 && (
        <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2 text-xs text-muted">
          <span className="tabular">
            {paged
              ? `Showing ${page * pageSize + 1}-${Math.min(rows.length, (page + 1) * pageSize)} of ${rows.length}`
              : `${rows.length} ${rows.length === 1 ? 'record' : 'records'}`}
          </span>
          {paged && (
            <div className="flex items-center gap-1">
              <PageButton label="Previous page" disabled={page === 0} onClick={() => setPage(page - 1)}><TbChevronLeft size={15} /></PageButton>
              {Array.from({ length: pages }, (_, i) => i)
                .filter((i) => pages <= 7 || Math.abs(i - page) <= 1 || i === 0 || i === pages - 1)
                .map((i, idx, list) => (
                  <span key={i} className="flex items-center gap-1">
                    {idx > 0 && i - list[idx - 1] > 1 && <span className="px-1">...</span>}
                    <PageButton label={`Page ${i + 1}`} active={i === page} onClick={() => setPage(i)}>{i + 1}</PageButton>
                  </span>
                ))}
              <PageButton label="Next page" disabled={page === pages - 1} onClick={() => setPage(page + 1)}><TbChevronRight size={15} /></PageButton>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PageButton({ label, active, disabled, onClick, children }) {
  return (
    <button
      type="button" aria-label={label} aria-current={active ? 'page' : undefined} disabled={disabled} onClick={onClick}
      className={`grid h-7 min-w-7 place-items-center rounded-sm border px-1.5 text-xs font-semibold disabled:opacity-40 ${
        active ? 'border-accent bg-accent text-accent-fg' : 'border-line bg-surface text-fg hover:border-line-strong'
      }`}
    >
      {children}
    </button>
  );
}

// Group header row + its rows (hidden when collapsed)
function GroupRows({ group, colSpan, isCollapsed, onToggle, renderRow }) {
  return (
    <>
      {group.name !== null && (
        <tr className="cursor-pointer border-b border-line bg-surface-alt/60 hover:bg-surface-alt" onClick={onToggle}>
          <td colSpan={colSpan} className="px-4 py-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-fg">
              <TbChevronDown size={14} className={`text-muted transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
              {group.name}
              <span className="rounded-sm bg-neutral-bg px-1.5 text-[11px] text-neutral-fg">{group.items.length}</span>
            </span>
          </td>
        </tr>
      )}
      {!isCollapsed && group.items.map(renderRow)}
    </>
  );
}
