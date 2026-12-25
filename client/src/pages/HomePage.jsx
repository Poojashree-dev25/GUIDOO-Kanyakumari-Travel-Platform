import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  Compass,
  Sparkles,
  Wallet,
  ShieldCheck,
  Users,
  MapPin,
  ArrowRight,
  PhoneCall,
  Calendar,
  Map as MapIcon,
  CheckCircle2,
  Building2,
  Quote,
} from 'lucide-react';
import { api } from '../lib/api';
import { CATEGORIES, formatINR } from '../lib/constants';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import SectionHeader from '../components/ui/SectionHeader';
import DestinationCard from '../components/ui/DestinationCard';
import SafeImage from '../components/ui/SafeImage';
import { CardSkeleton } from '../components/ui/Skeleton';
import { Reveal, StaggerGroup, StaggerItem, FloatingAccent } from '../components/ui/MotionPrimitives';
import PageTransition from '../components/layout/PageTransition';

const WHY_GUIDOO = [
  {
    icon: MapPin,
    title: 'Kanyakumari Only, Deeper',
    desc: 'Every route, note, and cultural insight is focused exclusively on Kanyakumari district — never diluted by generic India templates.',
  },
  {
    icon: Sparkles,
    title: 'Intelligent Day Planning',
    desc: 'Smart clustering keeps southern coast landmarks and Western Ghats waterfalls on sensible separate days with zero API key exposure.',
  },
  {
    icon: Wallet,
    title: 'Honest Cost Estimates',
    desc: 'Editable budgets clearly show assumptions for transport, food, stays, and activities — no hidden guesses or invented prices.',
  },
  {
    icon: ShieldCheck,
    title: 'Official Safety Directory',
    desc: 'Quick access to publicly listed district police stations, hospitals, disaster helplines, and consent-based location sharing.',
  },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Discover & Shortlist', desc: 'Browse 14 curated Kanyakumari landmarks across coasts, hills, forts, temples, and waterfalls.' },
  { step: '02', title: 'Generate Your Route', desc: 'Use our Kanyakumari trip planner to map Morning, Afternoon, and Evening stops with indicative budgets.' },
  { step: '03', title: 'Budget & Prepare Safely', desc: 'Fine-tune costs per traveller, check local precautions, and save verified district emergency lines.' },
  { step: '04', title: 'Connect Locally', desc: 'Save your plan to your dashboard and enquire with admin-verified Kanyakumari guides as partners join.' },
];

export default function HomePage() {
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('all');
  const [destinations, setDestinations] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [guides, setGuides] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const loadHomepage = () => {
    setLoading(true);
    setApiError('');
    Promise.all([
      api.get('/destinations?district=kanyakumari'),
      api.get('/experiences'),
      api.get('/guides'),
      api.get('/reviews'),
    ])
      .then(([dRes, eRes, gRes, rRes]) => {
        setDestinations(dRes.data || []);
        setExperiences((eRes.data || []).slice(0, 4));
        setGuides(gRes.data || []);
        setReviews((rRes.data || []).slice(0, 3));
      })
      .catch((err) => {
        setApiError(err.message || 'Unable to reach GUIDOO API on port 5055.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadHomepage();
  }, []);

  const featured = destinations.filter((d) => d.featured).slice(0, 6);
  const displayDests = featured.length ? featured : destinations.slice(0, 6);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (searchCategory && searchCategory !== 'all') params.set('category', searchCategory);
    navigate(`/destinations${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <PageTransition>
      {/* 1. CINEMATIC KANYAKUMARI HERO */}
      <section className="relative min-h-[82vh] max-h-[840px] flex flex-col justify-end overflow-hidden bg-charcoal text-ivory">
        <motion.div
          initial={reduced ? { scale: 1 } : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: reduced ? 0 : 12, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <SafeImage
            src="/images/hero-kanyakumari.jpg"
            alt="Sunrise over Kanyakumari coastline where three seas meet"
            fallbackLabel="Kanyakumari · Where Three Seas Meet"
            priority
            className="h-full w-full object-cover"
            containerClassName="h-full w-full"
          />
        </motion.div>
        {/* Editorial vignette preserving authentic photography */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/45 to-charcoal/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-dark/70 via-forest-dark/25 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-10 sm:pb-12">
          <div className="max-w-3xl">
            <motion.div
              initial={reduced ? {} : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 rounded-full bg-ivory/12 border border-gold/40 backdrop-blur-md px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-soft mb-6"
            >
              <Compass className="h-3.5 w-3.5" />
              Kanyakumari District · Tamil Nadu, India
            </motion.div>

            <motion.h1
              initial={reduced ? {} : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-4xl sm:text-6xl lg:text-[4.4rem] leading-[1.06] tracking-tight text-ivory"
            >
              Discover Kanyakumari.
              <span className="block italic text-gold-soft font-normal mt-1">Where Every Journey Begins.</span>
            </motion.h1>

            <motion.p
              initial={reduced ? {} : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 text-base sm:text-lg text-ivory/85 max-w-xl leading-relaxed"
            >
              Explore coastal wonders, historic landmarks, hidden gems and unforgettable local experiences with GUIDOO,
              your intelligent travel companion.
            </motion.p>

            <motion.div
              initial={reduced ? {} : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Button to="/destinations" variant="gold" size="lg">
                Explore Kanyakumari <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/planner" variant="outline-light" size="lg">
                <Sparkles className="h-4 w-4" /> Plan My Trip
              </Button>
            </motion.div>
          </div>

          {/* Floating destination search interface */}
          <motion.form
            onSubmit={handleHeroSearch}
            initial={reduced ? {} : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 rounded-2xl bg-ivory/95 backdrop-blur-md p-2.5 sm:p-3 shadow-editorial border border-ivory/40 grid grid-cols-1 md:grid-cols-12 gap-2.5 max-w-4xl text-charcoal"
          >
            <div className="md:col-span-6 flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-ivory-soft border border-charcoal/8">
              <Search className="h-4 w-4 text-forest shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search beaches, forts, waterfalls, temples…"
                className="w-full bg-transparent text-sm text-charcoal placeholder:text-charcoal-muted/70 focus:outline-none"
                aria-label="Search Kanyakumari destinations"
              />
            </div>
            <div className="md:col-span-3 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-ivory-soft border border-charcoal/8">
              <MapPin className="h-4 w-4 text-terracotta shrink-0" />
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
                aria-label="Select destination category"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full h-full min-h-[44px] rounded-xl bg-forest hover:bg-forest-light text-ivory text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                Search District <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.form>
        </div>

        <FloatingAccent className="hidden xl:block absolute right-10 bottom-20 z-10" offset={8}>
          <div className="rounded-2xl bg-charcoal/70 border border-gold/35 backdrop-blur-md px-5 py-4 max-w-[230px] text-ivory">
            <p className="text-[10px] uppercase tracking-[0.2em] text-gold-soft">Tagline</p>
            <p className="font-display text-base leading-snug mt-1">
              Travel Smarter. Explore Deeper. Stay Safer.
            </p>
            <p className="text-[11px] text-ivory/65 mt-2">8.078° N · 77.552° E</p>
          </div>
        </FloatingAccent>
      </section>

      {/* District Quick-Facts Strip (eliminates blank transition below hero) */}
      <section className="bg-forest text-ivory border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-center sm:text-left">
          {[
            { num: `${destinations.length || 14}`, label: 'Curated Kanyakumari Places' },
            { num: '7', label: 'Themed Discovery Categories' },
            { num: '100 · 108 · 1077', label: 'Official Emergency Helplines' },
            { num: '100%', label: 'Kanyakumari-Focused v1' },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 justify-center lg:justify-start">
              <span className="font-display text-xl sm:text-2xl text-gold-soft font-semibold tracking-tight">{stat.num}</span>
              <span className="text-[11px] sm:text-xs text-ivory/80 leading-tight">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {apiError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="rounded-2xl bg-amber-50 border border-amber-300 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-950">
            <span>
              <strong>Live API notice:</strong> {apiError}. Ensure the backend is running on{' '}
              <code className="font-mono text-xs bg-amber-100 px-1.5 py-0.5 rounded">localhost:5055</code>.
            </span>
            <Button onClick={loadHomepage} size="sm" variant="outline">
              Retry Connection
            </Button>
          </div>
        </div>
      )}

      {/* 2. WHY TRAVEL WITH GUIDOO? */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <SectionHeader
          eyebrow="Why GUIDOO"
          title="Built for One Remarkable District — Not the Whole Map."
          description="Generic travel portals miss local pacing, ferry weather nuances, and honest ground realities. GUIDOO starts deeply focused on Kanyakumari district."
        />
        <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_GUIDOO.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title}>
                <div className="h-full rounded-editorial bg-ivory-soft border border-charcoal/8 p-6 sm:p-7 shadow-card hover:shadow-card-hover transition-shadow duration-300">
                  <span className="h-11 w-11 rounded-xl bg-forest/10 text-forest flex items-center justify-center mb-5">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-xl text-charcoal">{item.title}</h3>
                  <p className="text-sm text-charcoal-muted leading-relaxed mt-2.5">{item.desc}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>

      {/* 3. EXPLORE KANYAKUMARI DESTINATIONS */}
      <section className="bg-ivory-deep/55 py-12 sm:py-16 border-y border-charcoal/6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Curated Discovery"
            title="Iconic Shores, Wooden Palaces & Mist-Wrapped Hills"
            description="14 carefully selected Kanyakumari district landmarks organized across beaches, nature, heritage, temples, waterfalls, adventure, and culture."
            action={
              <Button to="/destinations" variant="outline">
                View all {destinations.length || 14} places <ArrowRight className="h-4 w-4" />
              </Button>
            }
          />
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-5">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                to={c.slug === 'all' ? '/destinations' : `/destinations?category=${c.slug}`}
                className="shrink-0 rounded-full bg-ivory-soft border border-charcoal/12 hover:border-forest hover:bg-forest hover:text-ivory px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft transition-colors"
              >
                {c.name}
              </Link>
            ))}
          </div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayDests.map((dest) => (
                <DestinationCard key={dest.slug} destination={dest} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. AI TRIP PLANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="rounded-[2rem] overflow-hidden bg-forest text-ivory shadow-editorial grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
            <Badge variant="gold" className="w-fit bg-gold/20 text-gold-soft border-gold/40 mb-5">
              <Sparkles className="h-3.5 w-3.5" /> Kanyakumari AI Trip Planner
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.8rem] leading-[1.12]">
              A Balanced Day-Wise Itinerary in Seconds.
            </h2>
            <p className="mt-4 text-ivory/80 leading-relaxed max-w-xl">
              Tell GUIDOO your starting point, duration, budget tier, travellers, and interests. We group southern
              coast highlights and Western Ghats valleys into realistic Morning, Afternoon, and Evening plans — editable,
              saveable, and mapped with OpenStreetMap.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-ivory/15 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 text-gold-soft shrink-0 mt-0.5" />
                <span>Smart 1–7 day geographic pacing</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapIcon className="h-4 w-4 text-gold-soft shrink-0 mt-0.5" />
                <span>Interactive Leaflet route pins</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-gold-soft shrink-0 mt-0.5" />
                <span>Rule-based engine + optional AI hook</span>
              </div>
            </div>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button to="/planner" variant="gold" size="lg">
                Launch Trip Planner <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/budget" variant="outline-light" size="lg">
                Estimate Budget
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[300px] bg-forest-dark">
            <SafeImage
              src="/images/padmanabhapuram-palace.jpg"
              alt="Padmanabhapuram Palace wooden heritage courtyard in Kanyakumari district"
              fallbackLabel="Padmanabhapuram Palace"
              className="h-full w-full object-cover opacity-90"
              containerClassName="h-full w-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/90 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-charcoal/80 backdrop-blur-md border border-ivory/15 p-5 space-y-2">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold-soft">Sample Day 2 Preview</p>
              <p className="font-display text-lg">Royal Heritage & Coastal Forts</p>
              <ul className="text-xs text-ivory/80 space-y-1">
                <li>• Morning: Thanumalayan Temple, Suchindram</li>
                <li>• Afternoon: Padmanabhapuram Palace & Udayagiri Fort</li>
                <li>• Evening: Sothavilai Beach sunset walk</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LOCAL EXPERIENCES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <SectionHeader
          eyebrow="Local Experiences"
          title="Beyond Sightseeing: Stories, Flavours & Living Crafts"
          description="Explore curated experience concepts spanning coastal walks, Nanjil Nadu food trails, heritage circuits, and Western Ghats nature. Sample concepts are clearly labelled pending partner verification."
          action={
            <Button to="/guides" variant="outline">
              Explore experiences <ArrowRight className="h-4 w-4" />
            </Button>
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {experiences.map((exp) => (
            <Reveal key={exp.slug}>
              <Link
                to="/guides"
                className="group flex flex-col h-full rounded-editorial overflow-hidden bg-ivory-soft border border-charcoal/8 shadow-card hover:shadow-card-hover transition-all duration-300"
              >
                <div className="aspect-[16/10] relative overflow-hidden">
                  <SafeImage
                    src={exp.image}
                    alt={exp.title}
                    fallbackLabel={exp.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                    containerClassName="h-full w-full"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant="warning">Sample Concept</Badge>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-terracotta font-semibold">{exp.category.replace('-', ' ')}</p>
                  <h3 className="font-display text-lg text-charcoal mt-1 group-hover:text-forest transition-colors">{exp.title}</h3>
                  <p className="text-xs text-charcoal-muted mt-2 line-clamp-2 flex-1">{exp.description}</p>
                  <p className="text-[11px] text-charcoal-soft pt-3 mt-3 border-t border-charcoal/8">{exp.location}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 6. DISCOVER LOCAL GUIDES */}
      <section className="bg-ivory-deep/55 py-12 sm:py-16 border-y border-charcoal/6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Local Guides"
            title="Meet Genuine, Admin-Verified Storytellers"
            description="GUIDOO never fabricates guide profiles, star ratings, or reviews. Local guides appear here only after submitting credentials and completing admin review."
            action={
              <Button to="/partners" variant="terracotta">
                Register as a Local Guide
              </Button>
            }
          />
          {guides.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {guides.slice(0, 3).map((g) => (
                <div key={g._id} className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card">
                  <Badge variant="success">Verified Guide</Badge>
                  <h3 className="font-display text-xl text-charcoal mt-3">{g.name}</h3>
                  <p className="text-xs text-terracotta uppercase tracking-[0.14em] mt-1">{g.location}</p>
                  <p className="text-sm text-charcoal-muted mt-3 line-clamp-3">{g.bio}</p>
                  <Button to="/guides" variant="outline" size="sm" className="mt-5">
                    Enquire Now
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-editorial bg-ivory-soft border border-dashed border-forest/30 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-2xl">
                <span className="h-12 w-12 rounded-2xl bg-forest/10 text-forest flex items-center justify-center shrink-0">
                  <Users className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="font-display text-2xl text-charcoal">Onboarding Our First Cohort of Verified Guides</h3>
                  <p className="text-sm text-charcoal-muted mt-1.5 leading-relaxed">
                    Are you a licensed guide, historian, or coastal storyteller based in Kanyakumari, Nagercoil,
                    Suchindram, or Marthandam? Apply through our Partner Portal for free MVP listing review.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Button to="/partners" variant="primary">Apply as Guide</Button>
                <Button to="/guides" variant="outline">View Directory</Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. SMART BUDGET PLANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-terracotta">
              <span className="h-px w-7 bg-terracotta/60" /> Smart Budget Planner
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.12] text-charcoal">
              Know Your Estimate Before You Pack.
            </h2>
            <p className="text-charcoal-muted leading-relaxed">
              Adjust transportation, food, accommodation, activities, and buffer expenses interactively. View live
              per-person and total group estimates — always labelled with clear assumptions so there are no surprises.
            </p>
            <div className="pt-2">
              <Button to="/budget" variant="primary" size="lg">
                Open Budget Calculator <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-6">
            <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 shadow-editorial p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-charcoal/8">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-charcoal-muted">Example · 2 Days · 2 Travellers</p>
                  <p className="font-display text-2xl text-charcoal mt-0.5">Smart Balanced Preset</p>
                </div>
                <Badge variant="gold">Indicative</Badge>
              </div>
              {[
                { label: 'Transportation', amount: 2800 },
                { label: 'Local Food & Dining', amount: 3400 },
                { label: 'Accommodation (1 night)', amount: 2000 },
                { label: 'Activities & Ferry', amount: 1400 },
                { label: 'Buffer & Other', amount: 1200 },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between text-sm">
                  <span className="text-charcoal-soft">{row.label}</span>
                  <span className="font-medium text-charcoal">{formatINR(row.amount)}</span>
                </div>
              ))}
              <div className="pt-4 mt-2 border-t border-charcoal/10 flex items-center justify-between">
                <div>
                  <p className="text-xs text-charcoal-muted">Total Group Estimate</p>
                  <p className="font-display text-3xl text-forest">{formatINR(10800)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-charcoal-muted">Per Person</p>
                  <p className="font-display text-2xl text-terracotta">{formatINR(5400)}</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. TRAVEL SAFETY */}
      <section className="bg-charcoal text-ivory py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-6 space-y-5">
            <Badge variant="gold" className="bg-gold/18 text-gold-soft border-gold/35">
              <ShieldCheck className="h-3.5 w-3.5" /> Kanyakumari Travel Safety
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.12]">
              Official Helplines & Practical Field Precautions.
            </h2>
            <p className="text-ivory/80 leading-relaxed">
              From rocky ocean currents at Muttom Beach to slippery waterfall ledges at Thirparappu, we pair every
              destination with grounded safety advice and publicly listed district police, hospital, and disaster
              helplines.
            </p>
            <p className="text-xs text-ivory/60 border-l-2 border-gold/50 pl-3.5 leading-relaxed">
              Disclaimer: GUIDOO compiles official public directory information and optional consent-based location
              sharing links. GUIDOO is not an emergency-response dispatch service and cannot guarantee personal safety.
            </p>
            <Button to="/safety" variant="gold" size="lg">
              Open Safety Hub <ArrowRight className="h-4 w-4" />
            </Button>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Police Control Room', num: '100', sub: '24/7 Tamil Nadu Police' },
              { label: 'Medical / Ambulance', num: '108', sub: 'Emergency medical support' },
              { label: 'Disaster Management', num: '1077', sub: 'Collectorate Control Room' },
              { label: 'Women Helpline', num: '1091', sub: 'Dedicated support line' },
            ].map((line) => (
              <a
                key={line.num}
                href={`tel:${line.num}`}
                className="group rounded-2xl bg-forest/35 border border-ivory/12 hover:border-gold/50 p-5 transition-all duration-300"
              >
                <PhoneCall className="h-5 w-5 text-gold-soft mb-3" />
                <p className="font-display text-3xl text-ivory">{line.num}</p>
                <p className="text-sm font-medium text-ivory/90 mt-1">{line.label}</p>
                <p className="text-xs text-ivory/60 mt-0.5">{line.sub}</p>
              </a>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 9. HOW GUIDOO WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <SectionHeader
          eyebrow="How It Works"
          title="Four Quietly Smart Steps to a Better Trip"
          align="center"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {HOW_IT_WORKS.map((item) => (
            <Reveal key={item.step}>
              <div className="relative h-full rounded-editorial bg-ivory-soft border border-charcoal/8 p-6 shadow-card">
                <span className="font-display text-4xl text-gold/80 leading-none">{item.step}</span>
                <h3 className="font-display text-xl text-charcoal mt-4">{item.title}</h3>
                <p className="text-sm text-charcoal-muted leading-relaxed mt-2">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 10. TRAVELLER TESTIMONIALS (honestly labelled sample content) */}
      <section className="bg-ivory-deep/55 py-12 sm:py-16 border-y border-charcoal/6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Traveller Stories"
            title="Real Voices — Clearly Distinguished from Samples"
            description="Only admin-moderated real submissions appear as verified reviews. Until our live community grows, preview cards are explicitly labelled as sample content."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <Reveal key={rev._id}>
                <div className="h-full rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 sm:p-7 shadow-card flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <Quote className="h-6 w-6 text-gold" />
                    <Badge variant={rev.isSample ? 'warning' : 'success'}>
                      {rev.isSample ? 'Sample Content' : 'Verified Review'}
                    </Badge>
                  </div>
                  {rev.title && <h3 className="font-display text-lg text-charcoal mb-2">{rev.title}</h3>}
                  <p className="text-sm text-charcoal-muted leading-relaxed flex-1">{rev.comment}</p>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest pt-4 mt-4 border-t border-charcoal/8">
                    {rev.authorName}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 11. BUSINESS PARTNER ONBOARDING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6 sm:pt-16 sm:pb-8">
        <div className="rounded-[2rem] bg-gradient-to-br from-terracotta via-terracotta to-terracotta-dark text-ivory p-7 sm:p-10 lg:p-12 shadow-editorial flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory/90">
              <Building2 className="h-4 w-4" /> B2B Partner Portal
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.8rem] leading-[1.12]">
              Grow Your Tourism Business With GUIDOO.
            </h2>
            <p className="text-ivory/90 leading-relaxed">
              Local tour guides, homestays, travel agencies, and cultural experience hosts in Kanyakumari district can
              apply for free listing during our MVP launch. Every submission undergoes admin review before going live.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button to="/partners" variant="gold" size="lg">
              Apply as a Partner <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
