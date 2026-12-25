import { Link } from 'react-router-dom';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium tracking-wide rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory active:scale-[0.98] disabled:opacity-55 disabled:pointer-events-none';

  const variants = {
    primary: 'bg-forest text-ivory hover:bg-forest-light shadow-card hover:shadow-card-hover',
    terracotta: 'bg-terracotta text-ivory hover:bg-terracotta-dark shadow-card hover:shadow-card-hover',
    gold: 'bg-gold text-charcoal hover:bg-gold-soft shadow-card',
    outline: 'border border-forest/35 text-forest hover:bg-forest hover:text-ivory',
    'outline-light': 'border border-ivory/50 text-ivory hover:bg-ivory hover:text-forest backdrop-blur-sm',
    ghost: 'text-charcoal hover:bg-ivory-deep',
  };

  const sizes = {
    sm: 'text-xs px-4 py-2',
    md: 'text-sm px-6 py-2.5',
    lg: 'text-sm sm:text-base px-7 py-3.5',
  };

  const classes = `${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
