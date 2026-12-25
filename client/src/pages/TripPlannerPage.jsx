import { useEffect, useState, useMemo } from 'react';
import {
  Sparkles,
  Calendar,
  Users,
  Wallet,
  MapPin,
  Save,
  Trash2,
  Plus,
  Edit3,
  Check,
  AlertCircle,
  Compass,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../lib/constants';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import KanyakumariMap from '../components/map/KanyakumariMap';
import PageTransition from '../components/layout/PageTransition';

const INTEREST_OPTIONS = ['beaches', 'nature', 'heritage', 'temples', 'waterfalls', 'adventure', 'culture'];
const STYLES = ['balanced', 'relaxed', 'adventure', 'heritage', 'family'];
const BUDGET_TIERS = [
  { key: 'budget', label: 'Budget' },
  { key: 'moderate', label: 'Moderate' },
  { key: 'comfort', label: 'Comfort' },
  { key: 'luxury', label: 'Luxury' },
];

export default function TripPlannerPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    startingLocation: 'Nagercoil',
    durationDays: 3,
    startDate: '',
    travellers: 2,
    budgetTier: 'moderate',
    budgetCapINR: '',
    travelStyle: 'balanced',
    interests: ['beaches', 'heritage', 'waterfalls'],
  });

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [plan, setPlan] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [editingSlot, setEditingSlot] = useState(null); // { dayIdx, actIdx }

  useEffect(() => {
    api.get('/destinations?district=kanyakumari').then((res) => setDestinations(res.data || [])).catch(() => {});
  }, []);

  const toggleInterest = (slug) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(slug)
        ? prev.interests.filter((i) => i !== slug)
        : [...prev.interests, slug],
    }));
  };

  const handleGenerate = async (e) => {
    e?.preventDefault();
    setGenerating(true);
    try {
      const res = await api.post('/trips/generate', {
        ...form,
        budgetCapINR: form.budgetCapINR ? Number(form.budgetCapINR) : null,
      });
      setPlan(res.data);
      setEditingSlot(null);
      showToast('Kanyakumari itinerary ready! You can edit any activity before saving.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const updateActivity = (dayIdx, actIdx, field, value) => {
    setPlan((prev) => {
      const nextDays = prev.days.map((day, dI) => {
        if (dI !== dayIdx) return day;
        return {
          ...day,
          activities: day.activities.map((act, aI) => {
            if (aI !== actIdx) return act;
            if (field === 'destinationSlug') {
              const found = destinations.find((d) => d.slug === value);
              return {
                ...act,
                destinationSlug: value,
                title: found ? found.name : act.title,
                coordinates: found ? found.coordinates : act.coordinates,
              };
            }
            return { ...act, [field]: value };
          }),
        };
      });
      return { ...prev, days: nextDays };
    });
  };

  const removeActivity = (dayIdx, actIdx) => {
    setPlan((prev) => ({
      ...prev,
      days: prev.days.map((day, dI) =>
        dI === dayIdx ? { ...day, activities: day.activities.filter((_, aI) => aI !== actIdx) } : day
      ),
    }));
  };

  const addActivity = (dayIdx) => {
    setPlan((prev) => ({
      ...prev,
      days: prev.days.map((day, dI) =>
        dI === dayIdx
          ? {
              ...day,
              activities: [
                ...day.activities,
                {
                  slot: 'Evening',
                  title: 'Leisure / Local Food Stop',
                  destinationSlug: '',
                  notes: 'Edit to add your preferred cafe, sunset spot, or local rest break.',
                  estimatedCostINR: 0,
                  coordinates: null,
                },
              ],
            }
          : day
      ),
    }));
  };

  const handleSave = async () => {
    if (!plan) return;
    if (!user) {
      showToast('Please sign in first to save your itinerary to your dashboard.', 'info');
      return;
    }
    setSaving(true);
    try {
      await api.post('/trips/saved', plan);
      showToast('Itinerary saved to your Traveller Dashboard!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const routeMarkers = useMemo(() => {
    if (!plan) return [];
    let counter = 1;
    const markers = [];
    plan.days.forEach((day) => {
      day.activities.forEach((act) => {
        if (act.coordinates?.lat && act.coordinates?.lng) {
          markers.push({
            id: `${day.dayNumber}-${counter}`,
            slug: act.destinationSlug,
            name: `Day ${day.dayNumber} · ${act.title}`,
            subtitle: `${act.slot} stop`,
            coordinates: act.coordinates,
            orderLabel: String(counter++),
            color: day.dayNumber % 2 === 1 ? '#0E4D3B' : '#C65A3A',
          });
        }
      });
    });
    return markers;
  }, [plan]);

  return (
    <PageTransition>
      <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-7">
          <Badge variant="gold" className="mb-3">
            <Sparkles className="h-3.5 w-3.5" /> Kanyakumari AI Trip Planner
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl text-charcoal leading-tight">
            Craft Your Kanyakumari Route
          </h1>
          <p className="text-charcoal-muted mt-3 leading-relaxed">
            Built exclusively around Kanyakumari district geography. When no external AI provider key is configured on
            the server, GUIDOO uses a deterministic rule-based route engine — zero API cost, zero exposed keys.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Planner Input Form */}
          <form
            onSubmit={handleGenerate}
            className="lg:col-span-4 rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card space-y-5 lg:sticky lg:top-24"
          >
            <h2 className="font-display text-2xl text-charcoal">Trip Preferences</h2>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                Starting Location
              </label>
              <div className="relative">
                <MapPin className="h-4 w-4 text-forest absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.startingLocation}
                  onChange={(e) => setForm({ ...form, startingLocation: e.target.value })}
                  placeholder="e.g., Nagercoil, Kanyakumari, Trivandrum"
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Duration (Days)
                </label>
                <div className="relative">
                  <Calendar className="h-4 w-4 text-forest absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={form.durationDays}
                    onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
                    className="w-full rounded-xl bg-ivory border border-charcoal/12 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Travellers
                </label>
                <div className="relative">
                  <Users className="h-4 w-4 text-forest absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={form.travellers}
                    onChange={(e) => setForm({ ...form, travellers: Number(e.target.value) })}
                    className="w-full rounded-xl bg-ivory border border-charcoal/12 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                Preferred Start Date (Optional)
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full rounded-xl bg-ivory border border-charcoal/12 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-2">
                Budget Tier
              </label>
              <div className="grid grid-cols-2 gap-2">
                {BUDGET_TIERS.map((tier) => (
                  <button
                    type="button"
                    key={tier.key}
                    onClick={() => setForm({ ...form, budgetTier: tier.key })}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold border transition-all ${
                      form.budgetTier === tier.key
                        ? 'bg-forest text-ivory border-forest'
                        : 'bg-ivory border-charcoal/12 text-charcoal-soft hover:border-forest/40'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                Optional Budget Cap (₹ total)
              </label>
              <div className="relative">
                <Wallet className="h-4 w-4 text-terracotta absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min={0}
                  value={form.budgetCapINR}
                  onChange={(e) => setForm({ ...form, budgetCapINR: e.target.value })}
                  placeholder="Leave blank for preset estimate"
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                Travel Style
              </label>
              <select
                value={form.travelStyle}
                onChange={(e) => setForm({ ...form, travelStyle: e.target.value })}
                className="w-full rounded-xl bg-ivory border border-charcoal/12 px-3.5 py-2.5 text-sm capitalize focus:outline-none focus:ring-2 focus:ring-forest/30"
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-2">
                Interests
              </label>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((slug) => {
                  const active = form.interests.includes(slug);
                  return (
                    <button
                      type="button"
                      key={slug}
                      onClick={() => toggleInterest(slug)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] border transition-all ${
                        active
                          ? 'bg-terracotta text-ivory border-terracotta'
                          : 'bg-ivory border-charcoal/12 text-charcoal-soft hover:border-terracotta/40'
                      }`}
                    >
                      {slug}
                    </button>
                  );
                })}
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={generating}>
              <Sparkles className="h-4 w-4" />
              {generating ? 'Building Itinerary…' : 'Generate Kanyakumari Plan'}
            </Button>
          </form>

          {/* Generated Itinerary Workspace */}
          <div className="lg:col-span-8 space-y-6">
            {!plan ? (
              <div className="rounded-editorial bg-ivory-soft border border-dashed border-forest/25 p-12 text-center space-y-4">
                <span className="mx-auto h-14 w-14 rounded-2xl bg-forest/10 text-forest flex items-center justify-center">
                  <Compass className="h-7 w-7" />
                </span>
                <h2 className="font-display text-3xl text-charcoal">Ready When You Are</h2>
                <p className="text-sm text-charcoal-muted max-w-md mx-auto leading-relaxed">
                  Choose your dates, group size, and interests on the left to generate a day-wise Kanyakumari itinerary
                  with Morning, Afternoon, and Evening stops plus an interactive OpenStreetMap route.
                </p>
              </div>
            ) : (
              <>
                {/* Header Summary */}
                <div className="rounded-editorial bg-forest text-ivory p-6 sm:p-8 shadow-editorial space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex-1 min-w-[220px]">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <Badge variant="gold" className="bg-gold/25 text-gold-soft border-gold/40">
                          {plan.generatedBy === 'ai-provider' ? 'AI Assisted' : 'Rule-Based Engine (Fallback)'}
                        </Badge>
                        <Badge variant="ivory" className="text-charcoal">
                          {plan.durationDays} Day(s) · {plan.travellers} Traveller(s)
                        </Badge>
                      </div>
                      <input
                        type="text"
                        value={plan.title}
                        onChange={(e) => setPlan({ ...plan, title: e.target.value })}
                        className="w-full bg-transparent font-display text-2xl sm:text-3xl text-ivory border-b border-ivory/25 focus:border-gold focus:outline-none pb-1"
                        aria-label="Itinerary title"
                      />
                    </div>
                    <Button onClick={handleSave} variant="gold" disabled={saving}>
                      <Save className="h-4 w-4" />
                      {saving ? 'Saving…' : 'Save Itinerary'}
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    <div className="rounded-xl bg-ivory/10 p-3">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-ivory/70">Total Est.</p>
                      <p className="font-display text-xl text-gold-soft">{formatINR(plan.estimatedBudget.totalGroupINR)}</p>
                    </div>
                    <div className="rounded-xl bg-ivory/10 p-3">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-ivory/70">Per Person</p>
                      <p className="font-display text-xl">{formatINR(plan.estimatedBudget.perPersonINR)}</p>
                    </div>
                    <div className="rounded-xl bg-ivory/10 p-3">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-ivory/70">Transport</p>
                      <p className="font-display text-xl">{formatINR(plan.estimatedBudget.transport)}</p>
                    </div>
                    <div className="rounded-xl bg-ivory/10 p-3">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-ivory/70">Stay Est.</p>
                      <p className="font-display text-xl">{formatINR(plan.estimatedBudget.accommodation)}</p>
                    </div>
                  </div>
                  <p className="text-xs text-ivory/75 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-gold-soft shrink-0 mt-0.5" />
                    {plan.estimatedBudget.disclaimer}
                  </p>
                </div>

                {/* Route Map */}
                {routeMarkers.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-display text-2xl text-charcoal">Route Map Overview</h3>
                    <KanyakumariMap markers={routeMarkers} showRoute height="340px" />
                    <p className="text-xs text-charcoal-muted">
                      Numbered pins trace your planned sequence across Kanyakumari district (straight-line visual guide;
                      confirm road distances locally).
                    </p>
                  </div>
                )}

                {/* Editable Days */}
                <div className="space-y-5">
                  {plan.days.map((day, dayIdx) => (
                    <div key={day.dayNumber} className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card space-y-4">
                      <div className="flex items-center justify-between gap-3 pb-3 border-b border-charcoal/8">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta">
                            Day {day.dayNumber}
                          </span>
                          <h3 className="font-display text-2xl text-charcoal">{day.theme}</h3>
                        </div>
                        <button
                          onClick={() => addActivity(dayIdx)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-forest/10 hover:bg-forest text-forest hover:text-ivory px-3.5 py-1.5 text-xs font-semibold transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Stop
                        </button>
                      </div>

                      <div className="space-y-3">
                        {day.activities.map((act, actIdx) => {
                          const isEditing = editingSlot?.dayIdx === dayIdx && editingSlot?.actIdx === actIdx;
                          return (
                            <div
                              key={`${day.dayNumber}-${actIdx}`}
                              className="rounded-2xl bg-ivory border border-charcoal/8 p-4 space-y-2.5"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                  <Badge variant={act.slot === 'Morning' ? 'gold' : act.slot === 'Afternoon' ? 'forest' : 'terracotta'}>
                                    {act.slot}
                                  </Badge>
                                  {isEditing ? (
                                    <div className="mt-3 space-y-2.5">
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <select
                                          value={act.slot}
                                          onChange={(e) => updateActivity(dayIdx, actIdx, 'slot', e.target.value)}
                                          className="rounded-lg bg-ivory-soft border border-charcoal/15 px-3 py-2 text-xs"
                                        >
                                          <option>Morning</option>
                                          <option>Afternoon</option>
                                          <option>Evening</option>
                                        </select>
                                        <select
                                          value={act.destinationSlug || ''}
                                          onChange={(e) => updateActivity(dayIdx, actIdx, 'destinationSlug', e.target.value)}
                                          className="rounded-lg bg-ivory-soft border border-charcoal/15 px-3 py-2 text-xs"
                                        >
                                          <option value="">Custom stop</option>
                                          {destinations.map((d) => (
                                            <option key={d.slug} value={d.slug}>{d.name}</option>
                                          ))}
                                        </select>
                                      </div>
                                      <input
                                        type="text"
                                        value={act.title}
                                        onChange={(e) => updateActivity(dayIdx, actIdx, 'title', e.target.value)}
                                        className="w-full rounded-lg bg-ivory-soft border border-charcoal/15 px-3 py-2 text-sm font-medium"
                                      />
                                      <textarea
                                        rows={2}
                                        value={act.notes}
                                        onChange={(e) => updateActivity(dayIdx, actIdx, 'notes', e.target.value)}
                                        className="w-full rounded-lg bg-ivory-soft border border-charcoal/15 px-3 py-2 text-xs"
                                      />
                                    </div>
                                  ) : (
                                    <>
                                      <h4 className="font-display text-lg text-charcoal mt-2">{act.title}</h4>
                                      <p className="text-xs text-charcoal-muted leading-relaxed mt-1">{act.notes}</p>
                                    </>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={() => setEditingSlot(isEditing ? null : { dayIdx, actIdx })}
                                    aria-label={isEditing ? 'Done editing' : 'Edit stop'}
                                    className="p-2 rounded-lg text-charcoal-muted hover:bg-ivory-deep hover:text-forest"
                                  >
                                    {isEditing ? <Check className="h-4 w-4 text-forest" /> : <Edit3 className="h-4 w-4" />}
                                  </button>
                                  <button
                                    onClick={() => removeActivity(dayIdx, actIdx)}
                                    aria-label="Remove stop"
                                    className="p-2 rounded-lg text-charcoal-muted hover:bg-rose-50 hover:text-rose-700"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Travel Tips */}
                {plan.travelTips?.length > 0 && (
                  <div className="rounded-editorial bg-ivory-deep/70 border border-charcoal/10 p-6 space-y-3">
                    <h3 className="font-display text-2xl text-charcoal">Smart Kanyakumari Tips</h3>
                    <ul className="space-y-2 text-sm text-charcoal-soft">
                      {plan.travelTips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-gold mt-2 shrink-0" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
