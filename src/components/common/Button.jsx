export default function Button({ children, icon: Icon, variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'border-lime-400 bg-lime-400 text-ink-950 hover:border-lime-300 hover:bg-lime-300',
    secondary: 'border-ink-700 bg-ink-850 text-paper hover:border-ink-700 hover:bg-ink-800',
    outline: 'border-ink-700 bg-transparent text-paper-2 hover:bg-ink-800',
    danger: 'border-red-700/40 bg-red-700/10 text-red-300 hover:bg-red-700/20',
    ghost: 'border-transparent bg-transparent text-muted hover:bg-ink-800 hover:text-paper',
  };
  return (
    <button
      {...props}
      className={`inline-flex min-h-9 items-center justify-center gap-2 border px-3.5 py-2 text-xs font-semibold tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45 ${styles[variant] ?? styles.primary} ${className}`}
    >
      {Icon && <Icon aria-hidden="true" size={15} strokeWidth={2} />}
      {children}
    </button>
  );
}
