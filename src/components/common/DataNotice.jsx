import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function DataNotice({ status, message, onReset }) {
  if (status === 'ready') return null;
  const invalid = status === 'invalid';
  return (
    <div role={invalid ? 'alert' : 'status'} className={`mx-4 mt-4 flex flex-col gap-3 border px-4 py-3 sm:mx-6 sm:flex-row sm:items-center sm:justify-between lg:mx-8 ${invalid ? 'border-red-700/40 bg-red-950/30 text-red-200' : 'border-amber-700/40 bg-amber-950/20 text-amber-100'}`}>
      <div className="flex items-start gap-2.5"><AlertTriangle aria-hidden="true" size={17} className="mt-0.5 shrink-0" /><div><p className="text-xs font-semibold">{invalid ? 'Saved workspace needs attention' : 'Session-only mode'}</p><p className="mt-1 text-[10px] leading-4 opacity-80">{message}</p></div></div>
      {invalid && <button type="button" onClick={onReset} className="inline-flex h-8 items-center gap-1.5 self-start border border-red-300/30 px-3 text-[10px] font-semibold uppercase tracking-wide hover:bg-red-900/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300 sm:self-center"><RotateCcw aria-hidden="true" size={13} /> Restore samples</button>}
    </div>
  );
}
