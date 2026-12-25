import { useEffect, useState } from 'react';
import { Users, MapPin, Languages, Award, Send, CheckCircle2, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import { EXPERIENCE_CATEGORIES } from '../lib/constants';
import { useToast } from '../context/ToastContext';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import SafeImage from '../components/ui/SafeImage';
import Modal from '../components/ui/Modal';
import PageTransition from '../components/layout/PageTransition';

export default function GuidesPage() {
  const { showToast } = useToast();
  const [guides, setGuides] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [expCategory, setExpCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const [selectedGuide, setSelectedGuide] = useState(null);
  const [enquiry, setEnquiry] = useState({ travellerName: '', travellerEmail: '', preferredDate: '', message: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setApiError('');
    Promise.all([api.get('/guides'), api.get('/experiences')])
      .then(([gRes, eRes]) => {
        setGuides(gRes.data || []);
        setExperiences(eRes.data || []);
      })
      .catch((err) => setApiError(err.message || 'Unable to load guides/experiences from port 5055.'))
      .finally(() => setLoading(false));
  }, []);

  const filteredExperiences =
    expCategory === 'all' ? experiences : experiences.filter((e) => e.category === expCategory);

  const submitEnquiry = async (e) => {
    e.preventDefault();
    if (!selectedGuide) return;
    setSending(true);
    try {
      await api.post(`/guides/${selectedGuide._id}/enquire`, enquiry);
      showToast(`Enquiry sent to ${selectedGuide.name}.`, 'success');
      setSelectedGuide(null);
      setEnquiry({ travellerName: '', travellerEmail: '', preferredDate: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <PageTransition>
      <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {apiError && (
          <div className="rounded-2xl bg-amber-50 border border-amber-300 px-5 py-3.5 text-sm text-amber-950">
            <strong>API Error:</strong> {apiError} — confirm the backend is running on port <code className="font-mono text-xs">5055</code>.
          </div>
        )}
        {/* Guides Header */}
        <div>
          <Badge variant="forest" className="mb-3">
            <Users className="h-3.5 w-3.5" /> Kanyakumari Local Guides
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl text-charcoal leading-tight">
            Verified Guides & Local Experiences
          </h1>
          <p className="text-charcoal-muted mt-3 max-w-2xl leading-relaxed">
            Honesty comes first: GUIDOO does not populate fake guide ratings, fabricated profiles, or unverified badges.
            Every live guide profile below has completed admin verification.
          </p>
        </div>

        {/* Local Guides Directory */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-3xl text-charcoal">Admin-Verified Local Guides</h2>
            <Button to="/partners" variant="terracotta" size="sm">
              Apply as a Guide
            </Button>
          </div>

          {loading ? (
            <p className="text-sm text-charcoal-muted">Loading guide directory…</p>
          ) : guides.length === 0 ? (
            <div className="rounded-editorial bg-ivory-soft border border-dashed border-forest/30 p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <Badge variant="warning">Onboarding Open</Badge>
                <h3 className="font-display text-2xl text-charcoal">No Verified Guides Published Yet</h3>
                <p className="text-sm text-charcoal-muted leading-relaxed">
                  Local tour guides, historians, and nature specialists from Kanyakumari district can submit their
                  profile through the Partner Portal. Once approved by an admin, verified profiles appear right here
                  with direct enquiry support.
                </p>
              </div>
              <Button to="/partners" variant="primary">
                Register via Partner Portal
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {guides.map((guide) => (
                <div
                  key={guide._id}
                  className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-2xl bg-forest text-gold font-display text-xl flex items-center justify-center shrink-0">
                        {guide.name?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-display text-xl text-charcoal">{guide.name}</h3>
                        <p className="text-xs text-charcoal-muted inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-terracotta" /> {guide.location}
                        </p>
                      </div>
                    </div>
                    <Badge variant={guide.verificationStatus === 'verified' ? 'success' : 'warning'}>
                      {guide.verificationStatus === 'verified' ? (
                        <><CheckCircle2 className="h-3 w-3" /> Verified</>
                      ) : (
                        'Pending'
                      )}
                    </Badge>
                  </div>

                  <p className="text-sm text-charcoal-soft leading-relaxed flex-1">{guide.bio}</p>

                  <div className="space-y-2 text-xs text-charcoal-muted pt-3 border-t border-charcoal/8">
                    <p className="flex items-center gap-2">
                      <Languages className="h-3.5 w-3.5 text-forest" />
                      {(guide.languages || []).join(', ') || 'Language details on enquiry'}
                    </p>
                    <p className="flex items-center gap-2">
                      <Award className="h-3.5 w-3.5 text-gold-dark" />
                      {guide.experienceYears ? `${guide.experienceYears}+ years experience` : 'Experience noted on profile'}
                    </p>
                  </div>

                  <Button onClick={() => setSelectedGuide(guide)} variant="outline" size="sm" className="w-full">
                    <Send className="h-3.5 w-3.5" /> Send Enquiry
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Local Experiences Section */}
        <section className="space-y-6 pt-6 border-t border-charcoal/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-terracotta">
                <Sparkles className="h-3.5 w-3.5" /> Curated Concepts
              </span>
              <h2 className="font-display text-3xl text-charcoal mt-1">Local Experiences</h2>
              <p className="text-sm text-charcoal-muted mt-1">
                Coastal walks, Nanjil Nadu food trails, heritage circuits, cultural storytelling, and waterfall loops.
                Sample concepts are transparently labelled until hosted by verified local partners.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {EXPERIENCE_CATEGORIES.map((c) => (
              <button
                key={c.slug}
                onClick={() => setExpCategory(c.slug)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] border transition-colors ${
                  expCategory === c.slug
                    ? 'bg-forest text-ivory border-forest'
                    : 'bg-ivory-soft border-charcoal/12 text-charcoal-soft hover:border-forest/40'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExperiences.map((exp) => (
              <div
                key={exp.slug}
                className="rounded-editorial overflow-hidden bg-ivory-soft border border-charcoal/10 shadow-card flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-ivory-deep">
                  <SafeImage
                    src={exp.image}
                    alt={exp.title}
                    fallbackLabel={exp.title}
                    className="h-full w-full object-cover"
                    containerClassName="h-full w-full"
                  />
                  <div className="absolute top-3 left-3">
                    <Badge variant={exp.isSample ? 'warning' : 'success'}>
                      {exp.isSample ? 'Sample Concept' : 'Verified Host'}
                    </Badge>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-terracotta">
                    {exp.category.replace('-', ' ')} · {exp.duration}
                  </p>
                  <h3 className="font-display text-xl text-charcoal">{exp.title}</h3>
                  <p className="text-sm text-charcoal-muted leading-relaxed flex-1">{exp.description}</p>
                  <ul className="space-y-1 text-xs text-charcoal-soft pt-2 border-t border-charcoal/8">
                    {(exp.highlights || []).map((h) => (
                      <li key={h}>• {h}</li>
                    ))}
                  </ul>
                  <p className="text-xs italic text-charcoal-muted pt-2">{exp.priceNote}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Guide Enquiry Modal */}
        <Modal
          open={Boolean(selectedGuide)}
          onClose={() => setSelectedGuide(null)}
          title={selectedGuide ? `Enquire with ${selectedGuide.name}` : ''}
          subtitle="Share your preferred dates and interests. The guide receives your enquiry directly."
        >
          <form onSubmit={submitEnquiry} className="space-y-4">
            <input
              required
              type="text"
              placeholder="Your name"
              value={enquiry.travellerName}
              onChange={(e) => setEnquiry({ ...enquiry, travellerName: e.target.value })}
              className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Your email"
              value={enquiry.travellerEmail}
              onChange={(e) => setEnquiry({ ...enquiry, travellerEmail: e.target.value })}
              className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
            />
            <input
              type="date"
              value={enquiry.preferredDate}
              onChange={(e) => setEnquiry({ ...enquiry, preferredDate: e.target.value })}
              className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Group size, preferred Kanyakumari stops, or questions…"
              value={enquiry.message}
              onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })}
              className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
            />
            <Button type="submit" disabled={sending} className="w-full">
              {sending ? 'Sending…' : 'Send Enquiry'}
            </Button>
          </form>
        </Modal>
      </div>
    </PageTransition>
  );
}
