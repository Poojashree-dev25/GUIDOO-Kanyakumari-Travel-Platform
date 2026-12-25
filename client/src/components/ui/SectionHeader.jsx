import { Reveal } from './MotionPrimitives';

export default function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
  action = null,
}) {
  const centered = align === 'center';
  return (
    <Reveal
      className={`flex flex-col ${centered ? 'items-center text-center mx-auto max-w-2xl' : 'md:flex-row md:items-end md:justify-between gap-4'} mb-7 sm:mb-9`}
    >
      <div className={centered ? '' : 'max-w-2xl'}>
        {eyebrow && (
          <div className={`inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] mb-3 ${light ? 'text-gold-soft' : 'text-terracotta'}`}>
            <span className={`h-px w-7 ${light ? 'bg-gold-soft/70' : 'bg-terracotta/60'}`} />
            {eyebrow}
          </div>
        )}
        <h2
          className={`font-display text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.12] tracking-tight ${light ? 'text-ivory' : 'text-charcoal'}`}
        >
          {title}
        </h2>
        {description && (
          <p className={`mt-3.5 text-base sm:text-[1.05rem] leading-relaxed ${light ? 'text-ivory/80' : 'text-charcoal-muted'}`}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}
