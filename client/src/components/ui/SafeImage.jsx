import { useState } from 'react';
import { Compass } from 'lucide-react';

/**
 * Lazy-loading image component with accessible alt text and a bespoke editorial fallback
 * styled in GUIDOO's Forest Green / Gold / Warm Ivory palette.
 */
export default function SafeImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  fallbackLabel = 'Kanyakumari District',
  priority = false,
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-forest via-forest-dark to-charcoal text-ivory p-6 text-center ${containerClassName || className}`}
      >
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_20%,#D4AF37_0%,transparent_55%)]" />
        <Compass className="h-9 w-9 text-gold mb-2.5 stroke-[1.5]" />
        <p className="font-display text-lg tracking-wide text-ivory">{fallbackLabel}</p>
        <p className="text-[11px] uppercase tracking-[0.2em] text-ivory/65 mt-1">Photo Loading Fallback</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || fallbackLabel}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
