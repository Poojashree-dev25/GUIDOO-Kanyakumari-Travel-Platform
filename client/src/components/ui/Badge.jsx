export default function Badge({ children, variant = 'forest', className = '' }) {
  const styles = {
    forest: 'bg-forest/10 text-forest border-forest/20',
    terracotta: 'bg-terracotta/12 text-terracotta-dark border-terracotta/25',
    gold: 'bg-gold/18 text-charcoal border-gold/40',
    ivory: 'bg-ivory/90 text-charcoal border-charcoal/10 backdrop-blur-sm',
    dark: 'bg-charcoal text-ivory border-charcoal',
    warning: 'bg-amber-50 text-amber-900 border-amber-300',
    danger: 'bg-rose-50 text-rose-800 border-rose-200',
    success: 'bg-emerald-50 text-emerald-900 border-emerald-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${styles[variant] || styles.forest} ${className}`}
    >
      {children}
    </span>
  );
}
