import { useState } from 'react';
import { Building2, Search, CheckCircle2, Clock, ShieldCheck, Send } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import PageTransition from '../components/layout/PageTransition';

const TYPES = [
  { key: 'local-guide', label: 'Local Tour Guide' },
  { key: 'tourism-business', label: 'Travel Agency / Business' },
  { key: 'homestay', label: 'Homestay / Stay' },
  { key: 'experience', label: 'Experience Provider' },
];

export default function PartnerPortalPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    submissionType: 'local-guide',
    businessOrGuideName: '',
    contactPerson: '',
    email: '',
    phone: '',
    locality: 'Kanyakumari',
    languages: 'Tamil, English',
    experienceYears: 1,
    expertiseOrCategory: '',
    description: '',
    indicativePricingNote: '',
    websiteOrSocial: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookingUp, setLookingUp] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/partners/apply', form);
      setReceipt(res.data);
      showToast('Application submitted! Save your tracking code.', 'success');
      setForm({
        ...form,
        businessOrGuideName: '',
        contactPerson: '',
        email: '',
        phone: '',
        expertiseOrCategory: '',
        description: '',
        indicativePricingNote: '',
        websiteOrSocial: '',
      });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    setLookingUp(true);
    setLookupResult(null);
    try {
      const res = await api.get(`/partners/status/${encodeURIComponent(lookupCode.trim())}`);
      setLookupResult(res.data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLookingUp(false);
    }
  };

  const statusVariant = (status) => {
    if (status === 'approved') return 'success';
    if (status === 'rejected') return 'danger';
    if (status === 'under-review') return 'gold';
    return 'warning';
  };

  return (
    <PageTransition>
      <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-9">
        <div className="max-w-3xl space-y-3">
          <Badge variant="terracotta">
            <Building2 className="h-3.5 w-3.5" /> B2B Partner Portal
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl text-charcoal leading-tight">
            Grow Your Tourism Business With GUIDOO.
          </h1>
          <p className="text-charcoal-muted leading-relaxed">
            Built for Kanyakumari district tour guides, travel agencies, homestays, and experience providers. All
            applications undergo admin review before any listing is published publicly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Application Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 sm:p-8 shadow-card space-y-5"
          >
            <h2 className="font-display text-2xl text-charcoal">Submit Listing Application</h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {TYPES.map((t) => (
                <button
                  type="button"
                  key={t.key}
                  onClick={() => setForm({ ...form, submissionType: t.key })}
                  className={`rounded-xl px-3 py-2.5 text-xs font-semibold border transition-all text-center ${
                    form.submissionType === t.key
                      ? 'bg-forest text-ivory border-forest shadow-card'
                      : 'bg-ivory border-charcoal/12 text-charcoal-soft hover:border-forest/40'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Guide / Business Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.businessOrGuideName}
                  onChange={(e) => setForm({ ...form, businessOrGuideName: e.target.value })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Contact Person *
                </label>
                <input
                  required
                  type="text"
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Email *
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Phone / WhatsApp *
                </label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Locality in Kanyakumari District *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Kanyakumari, Nagercoil, Suchindram, Marthandam"
                  value={form.locality}
                  onChange={(e) => setForm({ ...form, locality: e.target.value })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Expertise / Service Category
                </label>
                <input
                  type="text"
                  placeholder="e.g., Heritage Walks, Coastal Homestay"
                  value={form.expertiseOrCategory}
                  onChange={(e) => setForm({ ...form, expertiseOrCategory: e.target.value })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Languages Spoken
                </label>
                <input
                  type="text"
                  value={form.languages}
                  onChange={(e) => setForm({ ...form, languages: e.target.value })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={form.experienceYears}
                  onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) || 0 })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                Description of Services / Listing *
              </label>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Tell travellers about your experience, credentials, Kanyakumari coverage area, and what makes your service special…"
                className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Indicative Pricing Note (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., Half-day guiding on enquiry"
                  value={form.indicativePricingNote}
                  onChange={(e) => setForm({ ...form, indicativePricingNote: e.target.value })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-soft mb-1.5">
                  Website or Social Handle (Optional)
                </label>
                <input
                  type="text"
                  value={form.websiteOrSocial}
                  onChange={(e) => setForm({ ...form, websiteOrSocial: e.target.value })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <p className="text-xs text-charcoal-muted flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-forest shrink-0" />
              Admin approval is mandatory before your profile or listing appears publicly on GUIDOO.
            </p>

            <Button type="submit" size="lg" disabled={submitting}>
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting…' : 'Submit Partner Application'}
            </Button>

            {receipt && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-2">
                <p className="font-display text-xl text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" /> Application Received!
                </p>
                <p className="text-sm text-emerald-900">
                  Save your tracking code to check review status anytime:{' '}
                  <strong className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-200">
                    {receipt.trackingCode}
                  </strong>
                </p>
              </div>
            )}
          </form>

          {/* Status Tracker */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card space-y-4">
              <h3 className="font-display text-2xl text-charcoal flex items-center gap-2">
                <Clock className="h-5 w-5 text-terracotta" /> Check Application Status
              </h3>
              <p className="text-xs text-charcoal-muted">
                Enter the tracking code you received upon submitting your application.
              </p>
              <form onSubmit={handleLookup} className="space-y-3">
                <input
                  type="text"
                  placeholder="e.g., GDO-XXXX-XXXXX"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm font-mono uppercase"
                />
                <Button type="submit" variant="outline" className="w-full" disabled={lookingUp}>
                  <Search className="h-4 w-4" /> {lookingUp ? 'Checking…' : 'Check Status'}
                </Button>
              </form>

              {lookupResult && (
                <div className="rounded-xl bg-ivory border border-charcoal/10 p-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-charcoal">{lookupResult.businessOrGuideName}</span>
                    <Badge variant={statusVariant(lookupResult.status)}>{lookupResult.status}</Badge>
                  </div>
                  <p className="text-xs text-charcoal-muted">
                    Type: {lookupResult.submissionType} · {lookupResult.locality}
                  </p>
                  {lookupResult.adminNotes && (
                    <p className="text-xs text-charcoal-soft bg-ivory-deep p-2.5 rounded-lg">
                      Note: {lookupResult.adminNotes}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-editorial bg-forest text-ivory p-6 space-y-3">
              <h3 className="font-display text-xl">Zero-Investment Launch Listing</h3>
              <p className="text-xs text-ivory/80 leading-relaxed">
                During GUIDOO’s Kanyakumari MVP launch, applying and getting listed as a verified local guide,
                homestay, or experience host is free.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}
