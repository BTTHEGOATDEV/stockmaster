const styles = {
  Healthy: 'border-lime-400/20 bg-lime-400/10 text-lime-300',
  'Low Stock': 'border-amber-300/25 bg-amber-300/10 text-amber-300',
  Critical: 'border-red-300/25 bg-red-300/10 text-red-300',
  'Out of Stock': 'border-red-300/30 bg-red-300/15 text-red-200',
  Received: 'border-lime-400/20 bg-lime-400/10 text-lime-300',
  Completed: 'border-lime-400/20 bg-lime-400/10 text-lime-300',
  Approved: 'border-lime-400/20 bg-lime-400/10 text-lime-300',
  Dispatched: 'border-lime-400/20 bg-lime-400/10 text-lime-300',
  'In Transit': 'border-sky-300/20 bg-sky-300/10 text-sky-300',
  Ordered: 'border-sky-300/20 bg-sky-300/10 text-sky-300',
  Processing: 'border-sky-300/20 bg-sky-300/10 text-sky-300',
  Confirmed: 'border-sky-300/20 bg-sky-300/10 text-sky-300',
  'Ready for Dispatch': 'border-sky-300/20 bg-sky-300/10 text-sky-300',
  'Pending Approval': 'border-amber-300/20 bg-amber-300/10 text-amber-300',
  Pending: 'border-amber-300/20 bg-amber-300/10 text-amber-300',
  'Partially Received': 'border-amber-300/20 bg-amber-300/10 text-amber-300',
  Draft: 'border-ink-700 bg-ink-800 text-muted',
  Cancelled: 'border-red-300/20 bg-red-300/10 text-red-300',
};

export default function Badge({ children, value }) {
  const label = value ?? children;
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap border px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] ${styles[label] ?? 'border-ink-700 bg-ink-800 text-muted'}`}><span aria-hidden="true" className="size-1.5 bg-current" />{label}</span>;
}
