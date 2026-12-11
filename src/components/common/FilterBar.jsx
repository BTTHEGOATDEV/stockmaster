import { Search, X } from 'lucide-react';

const selectClass = 'h-10 min-w-32 border border-ink-700 bg-ink-900 px-3 text-xs text-paper-2 outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20';

export default function FilterBar({ query, onQueryChange, placeholder = 'Search records…', filters = [], onReset, actions }) {
  const active = query || filters.some((item) => item.value);
  return (
    <div className="flex flex-col gap-2 border-b border-ink-800 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:p-4">
      <label className="relative min-w-0 flex-1 sm:min-w-52">
        <Search aria-hidden="true" size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <span className="sr-only">Search records</span>
        <input type="search" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder={placeholder} className="h-10 w-full border border-ink-700 bg-ink-950 pl-9 pr-3 text-xs text-paper outline-none placeholder:text-muted focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20" />
      </label>
      {filters.map((filter) => (
        <select key={filter.label} aria-label={filter.label} value={filter.value} onChange={(event) => filter.onChange(event.target.value)} className={selectClass}>
          <option value="">{filter.label}: all</option>
          {filter.options.map((option) => <option key={option.value ?? option} value={option.value ?? option}>{option.label ?? option}</option>)}
        </select>
      ))}
      {active && <button type="button" onClick={onReset} className="inline-flex h-9 items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-wide text-muted hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300"><X aria-hidden="true" size={13} /> Clear</button>}
      {actions && <div className="flex shrink-0 items-center gap-2 sm:ml-auto">{actions}</div>}
    </div>
  );
}
