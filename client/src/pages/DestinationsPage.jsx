import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Map as MapIcon, LayoutGrid, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../lib/api';
import { CATEGORIES } from '../lib/constants';
import DestinationCard from '../components/ui/DestinationCard';
import { CardSkeleton } from '../components/ui/Skeleton';
import Badge from '../components/ui/Badge';
import KanyakumariMap from '../components/map/KanyakumariMap';
import PageTransition from '../components/layout/PageTransition';

export default function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [category, setCategory] = useState(initialCat);
  const [search, setSearch] = useState(initialSearch);
  const [viewMode, setViewMode] = useState('grid');
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  // Keep filter state synced with URL query params when navigating from Footer/Home links
  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    setApiError('');
    const params = new URLSearchParams({ district: 'kanyakumari' });
    if (category && category !== 'all') params.set('category', category);
    if (search.trim()) params.set('search', search.trim());

    api
      .get(`/destinations?${params.toString()}`)
      .then((res) => setDestinations(res.data || []))
      .catch((err) => {
        setDestinations([]);
        setApiError(err.message || 'Unable to load destinations from backend.');
      })
      .finally(() => setLoading(false));
  }, [category, search]);

  const handleCategoryChange = (slug) => {
    setCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  const mapMarkers = useMemo(
    () =>
      destinations.map((d) => ({
        slug: d.slug,
        name: d.name,
        subtitle: `${d.primaryCategory} · ${d.area || 'Kanyakumari'}`,
        coordinates: d.coordinates,
        color: '#0E4D3B',
      })),
    [destinations]
  );

  return (
    <PageTransition>
      <div className="pt-24 pb-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
          <div className="max-w-2xl">
            <Badge variant="forest" className="mb-3">
              India · Tamil Nadu · Kanyakumari District
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl text-charcoal leading-tight">
              Explore Kanyakumari
            </h1>
            <p className="text-charcoal-muted mt-3 leading-relaxed">
              Curated coastal landmarks, Western Ghats waterfalls, wooden palaces, ancient temples, and hillside
              monuments across Kanyakumari district.
            </p>
          </div>

          <div className="inline-flex items-center rounded-full bg-ivory-deep p-1 border border-charcoal/10 w-fit">
            <button
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                viewMode === 'grid' ? 'bg-forest text-ivory shadow-card' : 'text-charcoal-soft hover:text-charcoal'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Grid
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                viewMode === 'map' ? 'bg-forest text-ivory shadow-card' : 'text-charcoal-soft hover:text-charcoal'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" /> Map
            </button>
          </div>
        </div>

        {/* Search & filter bar */}
        <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-4 sm:p-5 shadow-card mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-forest absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, area, or type (e.g., Suchindram, fort, waterfall)…"
                className="w-full rounded-full bg-ivory border border-charcoal/12 pl-11 pr-10 py-2.5 text-sm text-charcoal placeholder:text-charcoal-muted/70 focus:outline-none focus:ring-2 focus:ring-forest/30"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-charcoal-muted px-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-terracotta" />
              <span>{loading ? 'Loading…' : `${destinations.length} destinations found`}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((c) => {
              const active = category === c.slug;
              return (
                <button
                  key={c.slug}
                  onClick={() => handleCategoryChange(c.slug)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] border transition-all duration-200 ${
                    active
                      ? 'bg-forest text-ivory border-forest shadow-card'
                      : 'bg-ivory border-charcoal/12 text-charcoal-soft hover:border-forest/40 hover:text-forest'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results */}
        {viewMode === 'map' && (
          <div className="mb-10">
            <KanyakumariMap markers={mapMarkers} height="500px" />
          </div>
        )}

        {apiError && (
          <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-300 px-5 py-3.5 text-sm text-amber-950">
            <strong>API Error:</strong> {apiError} — verify backend is running on port <code className="font-mono text-xs">5055</code>.
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : destinations.length === 0 ? (
          <div className="rounded-editorial bg-ivory-soft border border-dashed border-charcoal/20 p-12 text-center">
            <p className="font-display text-2xl text-charcoal">No matching destinations found</p>
            <p className="text-sm text-charcoal-muted mt-2">Try clearing your search or choosing another category.</p>
            <button
              onClick={() => {
                setSearch('');
                handleCategoryChange('all');
              }}
              className="mt-5 rounded-full bg-forest text-ivory text-sm px-6 py-2.5"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <DestinationCard key={dest.slug} destination={dest} />
            ))}
          </div>
        )}

        <p className="text-xs text-charcoal-muted mt-10">
          * Indicative per-person local spend estimates exclude accommodation. Opening hours and official ticket
          tariffs are marked explicitly on each destination page for on-site confirmation.
        </p>
      </div>
    </PageTransition>
  );
}
