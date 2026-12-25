import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Wallet,
  ShieldAlert,
  Navigation,
  Heart,
  Info,
  Sparkles,
  CheckCircle2,
  Hospital,
  Phone,
  Send,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import SafeImage from '../components/ui/SafeImage';
import DestinationCard from '../components/ui/DestinationCard';
import KanyakumariMap from '../components/map/KanyakumariMap';
import { PageSkeleton } from '../components/ui/Skeleton';
import PageTransition from '../components/layout/PageTransition';

export default function DestinationDetailPage() {
  const { slug } = useParams();
  const { user, toggleSaved } = useAuth();
  const { showToast } = useToast();
  const [destination, setDestination] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [reviewForm, setReviewForm] = useState({ authorName: '', rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/destinations/${slug}`)
      .then((res) => {
        setDestination(res.data);
        setRelated(res.related || []);
        setReviews(res.reviews || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (user?.name && !reviewForm.authorName) {
      setReviewForm((f) => ({ ...f, authorName: user.name }));
    }
  }, [user, reviewForm.authorName]);

  if (loading) return <div className="pt-24"><PageSkeleton /></div>;
  if (error || !destination) {
    return (
      <div className="pt-32 pb-20 max-w-2xl mx-auto px-4 text-center space-y-4">
        <h1 className="font-display text-3xl text-charcoal">Destination Not Found</h1>
        <p className="text-charcoal-muted">{error || 'This location is not available in our Kanyakumari catalogue.'}</p>
        <Button to="/destinations" variant="primary">Back to Destinations</Button>
      </div>
    );
  }

  const isSaved = Boolean(user?.savedDestinations?.includes(destination.slug));

  const handleSave = async () => {
    if (!user) {
      showToast('Sign in to save destinations to your dashboard.', 'info');
      return;
    }
    try {
      await toggleSaved(destination.slug);
      showToast(isSaved ? 'Removed from saved places.' : `Saved ${destination.name}.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        ...reviewForm,
        targetType: 'destination',
        destinationSlug: destination.slug,
      });
      setReviewForm({ authorName: user?.name || '', rating: 5, title: '', comment: '' });
      showToast('Review submitted! It will appear after admin moderation.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <PageTransition>
      <article className="pt-24 pb-16">
        {/* Hero Banner */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:text-terracotta transition-colors mb-5"
          >
            <ArrowLeft className="h-4 w-4" /> All Kanyakumari Destinations
          </Link>

          <div className="relative rounded-[2rem] overflow-hidden aspect-[16/9] sm:aspect-[21/9] bg-charcoal shadow-editorial">
            <SafeImage
              src={destination.image}
              alt={destination.imageAlt || destination.name}
              fallbackLabel={destination.name}
              priority
              className="h-full w-full object-cover"
              containerClassName="h-full w-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-10 sm:right-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-ivory">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <Badge variant="gold" className="capitalize bg-gold/25 text-gold-soft border-gold/40">
                    {destination.primaryCategory}
                  </Badge>
                  <Badge variant="ivory" className="text-charcoal">
                    <MapPin className="h-3 w-3 text-terracotta" /> {destination.area}
                  </Badge>
                </div>
                <h1 className="font-display text-3xl sm:text-5xl leading-tight">{destination.name}</h1>
                {destination.subtitle && <p className="text-sm sm:text-base text-ivory/85 mt-1.5">{destination.subtitle}</p>}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={handleSave}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all ${
                    isSaved ? 'bg-terracotta text-ivory' : 'bg-ivory/90 text-charcoal hover:bg-ivory'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                  {isSaved ? 'Saved' : 'Save'}
                </button>
                <Button to="/planner" variant="gold" size="md">
                  <Sparkles className="h-4 w-4" /> Add to Plan
                </Button>
              </div>
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-10">
            <div className="lg:col-span-8 space-y-10">
              {/* Overview */}
              <section className="space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl text-charcoal">About This Place</h2>
                <p className="text-base text-charcoal-soft leading-relaxed">{destination.description}</p>
              </section>

              {/* Key Attractions */}
              {destination.attractions?.length > 0 && (
                <section className="rounded-editorial bg-ivory-soft border border-charcoal/8 p-6 sm:p-8 shadow-card">
                  <h2 className="font-display text-2xl text-charcoal mb-4">Key Highlights & Attractions</h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {destination.attractions.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-charcoal-soft">
                        <CheckCircle2 className="h-4 w-4 text-forest shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Map */}
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-2xl text-charcoal">Location & Map</h2>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${destination.coordinates.lat}&mlon=${destination.coordinates.lng}#map=14/${destination.coordinates.lat}/${destination.coordinates.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-forest hover:text-terracotta"
                  >
                    <Navigation className="h-3.5 w-3.5" /> Open in OpenStreetMap
                  </a>
                </div>
                <KanyakumariMap
                  markers={[
                    {
                      slug: destination.slug,
                      name: destination.name,
                      subtitle: destination.address || destination.area,
                      coordinates: destination.coordinates,
                    },
                  ]}
                  zoom={13}
                  height="360px"
                />
                <p className="text-xs text-charcoal-muted">
                  Address: {destination.address || `${destination.area}, Kanyakumari District, Tamil Nadu`} ({destination.coordinates.lat.toFixed(4)}° N, {destination.coordinates.lng.toFixed(4)}° E)
                </p>
              </section>

              {/* Safety Tips */}
              <section className="rounded-editorial bg-amber-50/75 border border-amber-200 p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2.5 text-amber-900">
                  <ShieldAlert className="h-5 w-5" />
                  <h2 className="font-display text-2xl">Safety Tips & Local Support</h2>
                </div>
                <ul className="space-y-2.5 text-sm text-amber-950/90">
                  {(destination.safetyTips || []).map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-terracotta mt-2 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-4 border-t border-amber-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-amber-950">
                  <div className="flex items-start gap-2">
                    <Hospital className="h-4 w-4 text-terracotta shrink-0 mt-0.5" />
                    <span>{destination.nearestHospital}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Phone className="h-4 w-4 text-forest shrink-0 mt-0.5" />
                    <span>{destination.nearestPoliceStation}</span>
                  </div>
                </div>
              </section>

              {/* Reviews */}
              <section className="space-y-5">
                <h2 className="font-display text-2xl text-charcoal">Traveller Reviews</h2>
                {reviews.length === 0 ? (
                  <p className="text-sm text-charcoal-muted bg-ivory-soft border border-dashed border-charcoal/15 rounded-2xl p-5">
                    No verified reviews for {destination.name} yet. Share your experience below — all submissions go
                    through admin moderation before publishing.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((r) => (
                      <div key={r._id} className="rounded-2xl bg-ivory-soft border border-charcoal/10 p-5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium text-charcoal">{r.authorName}</p>
                          <Badge variant={r.isSample ? 'warning' : 'success'}>
                            {r.isSample ? 'Sample' : `${r.rating}/5 ★`}
                          </Badge>
                        </div>
                        {r.title && <p className="font-display text-base mt-1">{r.title}</p>}
                        <p className="text-sm text-charcoal-muted mt-1">{r.comment}</p>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleReviewSubmit}
                  className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 space-y-4 shadow-card"
                >
                  <h3 className="font-display text-xl text-charcoal">Leave a Review (Moderated)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      type="text"
                      placeholder="Your name"
                      value={reviewForm.authorName}
                      onChange={(e) => setReviewForm({ ...reviewForm, authorName: e.target.value })}
                      className="rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                    />
                    <select
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                      className="rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{n} Stars</option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Short headline (optional)"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Share practical tips, best light, or helpful advice for fellow travellers…"
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                  />
                  <Button type="submit" disabled={submittingReview}>
                    <Send className="h-4 w-4" />
                    {submittingReview ? 'Submitting…' : 'Submit for Moderation'}
                  </Button>
                </form>
              </section>
            </div>

            {/* Sidebar Travel Facts */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card space-y-5 sticky top-24">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-charcoal/10">
                  <h3 className="font-display text-xl text-charcoal">Travel Information</h3>
                  <Badge variant="warning">Verify Locally</Badge>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Navigation className="h-4 w-4 text-forest shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-charcoal">How to Reach</p>
                      <p className="text-charcoal-muted mt-0.5">{destination.travelInfo?.howToReach}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-4 w-4 text-forest shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-charcoal">Opening Hours</p>
                      <p className="text-charcoal-muted mt-0.5">{destination.travelInfo?.openingHours}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Info className="h-4 w-4 text-forest shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-charcoal">Suggested Duration</p>
                      <p className="text-charcoal-muted mt-0.5">{destination.travelInfo?.suggestedDuration}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Wallet className="h-4 w-4 text-terracotta shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-charcoal">Indicative Local Budget</p>
                      <p className="text-charcoal-muted mt-0.5">
                        {destination.indicativeBudget?.minINR != null
                          ? `₹${destination.indicativeBudget.minINR} – ₹${destination.indicativeBudget.maxINR} per person`
                          : 'Confirm locally'}
                      </p>
                      <p className="text-xs text-charcoal-muted/80 mt-1">{destination.indicativeBudget?.note}</p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-ivory-deep/75 p-4 text-xs text-charcoal-soft leading-relaxed">
                    <p className="font-semibold text-charcoal mb-1">Best Time to Visit (Indicative)</p>
                    {destination.bestTimeToVisit?.note}
                  </div>
                  <div className="rounded-xl bg-forest/8 p-4 text-xs text-forest leading-relaxed">
                    <p className="font-semibold mb-1">Entry Fee Note</p>
                    {destination.travelInfo?.entryFeeNote}
                  </div>
                </div>

                <Button to="/budget" variant="outline" className="w-full">
                  Plan Full Trip Budget
                </Button>
              </div>
            </aside>
          </div>

          {/* Related Destinations */}
          {related.length > 0 && (
            <section className="mt-16 pt-12 border-t border-charcoal/10">
              <h2 className="font-display text-3xl text-charcoal mb-6">Nearby & Related in Kanyakumari</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {related.map((item) => (
                  <DestinationCard key={item.slug} destination={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </PageTransition>
  );
}
