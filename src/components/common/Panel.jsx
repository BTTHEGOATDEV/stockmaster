export default function Panel({ title, eyebrow, action, children, className = '', bodyClassName = '' }) {
  return (
    <section className={`border border-ink-800 bg-ink-900 ${className}`}>
      {(title || eyebrow || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-ink-800 px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            {eyebrow && <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-lime-400">{eyebrow}</p>}
            {title && <h2 className="mt-0.5 truncate text-sm font-semibold text-paper">{title}</h2>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
