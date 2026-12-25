import { Link } from 'react-router-dom';
import { MapPin, ArrowUpRight, Heart } from 'lucide-react';
import SafeImage from './SafeImage';
import Badge from './Badge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function DestinationCard({ destination }) {
  const { user, toggleSaved } = useAuth();
  const { showToast } = useToast();
  const isSaved = Boolean(user?.savedDestinations?.includes(destination.slug));

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Sign in to save Kanyakumari places to your dashboard.', 'info');
      return;
    }
    try {
      await toggleSaved(destination.slug);
      showToast(isSaved ? 'Removed from saved places.' : `Saved ${destination.name}.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <Link
      to={`/destinations/${destination.slug}`}
      className="group relative flex flex-col rounded-editorial overflow-hidden bg-ivory-soft border border-charcoal/8 shadow-card hover:shadow-card-hover transition-all duration-500"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-ivory-deep">
        <SafeImage
          src={destination.image}
          alt={destination.imageAlt || destination.name}
          fallbackLabel={destination.name}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
            destination.slug === 'thiruvalluvar-statue' ? 'object-top' : 'object-center'
          }`}
          containerClassName="h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/55 via-transparent to-charcoal/10 opacity-85 group-hover:opacity-95 transition-opacity" />

        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <Badge variant="ivory" className="capitalize">
            {destination.primaryCategory}
          </Badge>
          <button
            onClick={handleSave}
            aria-label={isSaved ? 'Remove from saved' : 'Save destination'}
            className={`h-9 w-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-300 ${
              isSaved
                ? 'bg-terracotta text-ivory shadow-card'
                : 'bg-ivory/85 text-charcoal hover:bg-ivory hover:text-terracotta'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center gap-1.5 text-xs text-ivory/95">
          <MapPin className="h-3.5 w-3.5 text-gold-soft shrink-0" />
          <span className="truncate">{destination.area || 'Kanyakumari District'}</span>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-5 sm:p-6">
        <h3 className="font-display text-xl sm:text-[1.35rem] leading-snug text-charcoal group-hover:text-forest transition-colors">
          {destination.name}
        </h3>
        {destination.subtitle && (
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-terracotta mt-1">
            {destination.subtitle}
          </p>
        )}
        <p className="text-sm text-charcoal-muted leading-relaxed mt-2.5 line-clamp-2 flex-1">
          {destination.summary}
        </p>

        <div className="pt-4 mt-4 border-t border-charcoal/8 flex items-center justify-between gap-2">
          <span className="text-xs text-charcoal-soft">
            {destination.indicativeBudget?.minINR != null
              ? `Est. ₹${destination.indicativeBudget.minINR}–₹${destination.indicativeBudget.maxINR}*`
              : 'Verify locally'}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-forest group-hover:gap-2 transition-all">
            Explore <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
