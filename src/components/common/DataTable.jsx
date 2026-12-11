import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Link } from 'react-router-dom';

const pageSize = 12;

export default function DataTable({ rows, columns, rowHref, mobileRender, emptyTitle = 'No records', emptyDescription = 'There are no records to show.' }) {
  const [sort, setSort] = useState({ key: columns.find((item) => item.defaultSort)?.key ?? columns[0]?.key, direction: 'asc' });
  const [page, setPage] = useState(1);
  const sorted = useMemo(() => {
    const column = columns.find((item) => item.key === sort.key);
    if (!column?.sortValue) return rows;
    return [...rows].sort((a, b) => String(column.sortValue(a) ?? '').localeCompare(String(column.sortValue(b) ?? ''), undefined, { numeric: true, sensitivity: 'base' }) * (sort.direction === 'asc' ? 1 : -1));
  }, [columns, rows, sort]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);
  const visible = sorted.slice((page - 1) * pageSize, page * pageSize);
  const toggle = (key) => {
    setSort((old) => ({ key, direction: old.key === key && old.direction === 'asc' ? 'desc' : 'asc' }));
    setPage(1);
  };
  if (!rows.length) return <div className="px-5 py-12 text-center"><p className="text-sm font-semibold text-paper">{emptyTitle}</p><p className="mt-1 text-xs text-muted">{emptyDescription}</p></div>;
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead><tr className="border-b border-ink-800 bg-ink-950 font-mono text-[9px] font-semibold uppercase tracking-[0.11em] text-muted">
            {columns.map((column) => <th key={column.key} className="whitespace-nowrap px-4 py-3">{column.sortValue ? <button type="button" onClick={() => toggle(column.key)} className="inline-flex items-center gap-1.5 hover:text-lime-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300" aria-label={`Sort by ${column.label}`}>{column.label}{sort.key !== column.key ? <ArrowUpDown aria-hidden="true" size={11} /> : sort.direction === 'asc' ? <ArrowUp aria-hidden="true" size={11} /> : <ArrowDown aria-hidden="true" size={11} />}</button> : column.label}</th>)}
          </tr></thead>
          <tbody className="divide-y divide-ink-800/80">
            {visible.map((row) => <tr key={row.id} className="transition hover:bg-ink-850/70">{columns.map((column, index) => <td key={column.key} className="px-4 py-3 text-xs text-paper-2">{index === 0 && rowHref ? <Link to={rowHref(row)} className="rounded-sm font-semibold text-paper hover:text-lime-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300">{column.render ? column.render(row) : row[column.key]}</Link> : column.render ? column.render(row) : row[column.key]}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
      <div className="divide-y divide-ink-800 md:hidden">
        {visible.map((row) => <article key={row.id} className="p-3.5">{mobileRender ? mobileRender(row) : <Link to={rowHref?.(row) ?? '#'} className="font-semibold text-paper">{row.name ?? row.title}</Link>}</article>)}
      </div>
      <div className="flex flex-col gap-2 border-t border-ink-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[9px] uppercase tracking-wide text-muted">Showing {Math.min((page - 1) * pageSize + 1, sorted.length)}–{Math.min(page * pageSize, sorted.length)} of {sorted.length}</p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1} className="h-8 border border-ink-700 px-3 text-[10px] font-semibold uppercase tracking-wide text-paper-2 hover:bg-ink-800 disabled:opacity-40">Previous</button>
          <span className="min-w-20 text-center font-mono text-[9px] text-muted">Page {page} / {pageCount}</span>
          <button type="button" onClick={() => setPage((value) => Math.min(pageCount, value + 1))} disabled={page === pageCount} className="h-8 border border-ink-700 px-3 text-[10px] font-semibold uppercase tracking-wide text-paper-2 hover:bg-ink-800 disabled:opacity-40">Next</button>
        </div>
      </div>
    </>
  );
}
