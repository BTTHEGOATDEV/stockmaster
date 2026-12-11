import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatNumber } from '../../utils/format.js';

const iconTones = {
  lime: 'bg-lime-400 text-ink-950',
  amber: 'bg-amber-300 text-ink-950',
  red: 'bg-red-300 text-ink-950',
  paper: 'bg-ink-700 text-paper',
};

export default function MetricCard({ label, value, note, icon: Icon, tone = 'lime', href, number = false }) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">{label}</p>
        <span className={`flex size-8 shrink-0 items-center justify-center ${iconTones[tone] ?? iconTones.lime}`}><Icon aria-hidden="true" size={16} /></span>
      </div>
      <p className="mt-4 font-mono text-[25px] font-semibold leading-none tracking-tight text-paper">{number ? formatNumber(value) : value}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-[10px] leading-4 text-muted">{note}</p>
        {href && <ArrowUpRight aria-hidden="true" size={14} className="shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-lime-300" />}
      </div>
    </>
  );
  const className = 'block border border-ink-800 bg-ink-900 p-4 transition hover:border-lime-500/45';
  return href ? <Link to={href} className={`${className} group focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300`}>{content}</Link> : <article className={className}>{content}</article>;
}
