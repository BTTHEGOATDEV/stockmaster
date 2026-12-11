import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <div className="mx-auto max-w-lg px-5 py-20 text-center"><p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-lime-300">404 / location not found</p><h1 className="mt-3 text-2xl font-semibold text-paper">This stock record isn’t on the map.</h1><p className="mt-2 text-sm leading-6 text-muted">The page may have moved or the requested demo record may no longer exist.</p><Link to="/dashboard" className="mt-6 inline-flex min-h-9 items-center justify-center border border-lime-400 bg-lime-400 px-3.5 py-2 text-xs font-semibold tracking-wide text-ink-950 hover:bg-lime-300">Return to overview</Link></div>;
}
