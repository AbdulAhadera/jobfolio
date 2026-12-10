/**
 * GridToolbar.jsx - Filter bar above a grid: search box, filters (children), Refresh and Export.
 * Every part is optional: it only shows when its prop is given.
 *  - search / onSearch / searchPlaceholder  search input with icon
 *  - children                               extra filters (selects, dates)
 *  - onRefresh, onExport, onAdd + addLabel  buttons on the right
 */
import { TbDownload, TbPlus, TbRefresh, TbSearch } from 'react-icons/tb';
import Button, { IconButton } from './Button.jsx';
import { inputClass } from './FormField.jsx';

export default function GridToolbar({ search, onSearch, searchPlaceholder = 'Search', onAdd, addLabel = 'Add', onRefresh, onExport, children }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 rounded-sm border border-line bg-surface p-2.5">
      {onSearch && (
        <div className="relative w-full sm:w-72">
          <TbSearch size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
          <input
            type="search" aria-label={searchPlaceholder} placeholder={searchPlaceholder}
            className={`${inputClass} pl-9`} value={search} onChange={(e) => onSearch(e.target.value)}
          />
        </div>
      )}
      {children}
      <div className="ml-auto flex items-center gap-1.5">
        {onRefresh && <IconButton icon={TbRefresh} label="Refresh" onClick={onRefresh} />}
        {onExport && <Button icon={TbDownload} onClick={onExport}>Export</Button>}
        {onAdd && <Button variant="primary" icon={TbPlus} onClick={onAdd}>{addLabel}</Button>}
      </div>
    </div>
  );
}
