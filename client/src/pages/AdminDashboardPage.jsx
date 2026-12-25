import { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ShieldCheck, Check, X, Plus, Trash2, BarChart3, MapPin, Building2, MessageSquare, Users } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import PageTransition from '../components/layout/PageTransition';

const TABS = [
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'partners', label: 'Partners', icon: Building2 },
  { key: 'destinations', label: 'Destinations', icon: MapPin },
  { key: 'guides', label: 'Guides', icon: Users },
  { key: 'reviews', label: 'Reviews', icon: MessageSquare },
];

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [partners, setPartners] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [guides, setGuides] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newDest, setNewDest] = useState({
    name: '',
    subtitle: '',
    primaryCategory: 'nature',
    area: '',
    summary: '',
    description: '',
    lat: 8.1833,
    lng: 77.4119,
  });

  const loadAll = () => {
    if (!user || user.role !== 'admin') return;
    Promise.all([
      api.get('/admin/analytics').catch(() => ({ data: null })),
      api.get('/admin/partners').catch(() => ({ data: [] })),
      api.get('/admin/destinations').catch(() => ({ data: [] })),
      api.get('/admin/guides').catch(() => ({ data: [] })),
      api.get('/admin/reviews').catch(() => ({ data: [] })),
    ]).then(([a, p, d, g, r]) => {
      setAnalytics(a.data);
      setPartners(p.data || []);
      setDestinations(d.data || []);
      setGuides(g.data || []);
      setReviews(r.data || []);
    });
  };

  useEffect(() => {
    loadAll();
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="pt-36 pb-20 max-w-lg mx-auto px-4 text-center space-y-4">
        <ShieldCheck className="h-10 w-10 text-terracotta mx-auto" />
        <h1 className="font-display text-3xl text-charcoal">Admin Authorization Required</h1>
        <p className="text-sm text-charcoal-muted">Please sign in with an administrator account to access GUIDOO management tools.</p>
        <Button to="/auth" variant="primary">Sign In</Button>
      </div>
    );
  }

  const updatePartner = async (id, status) => {
    try {
      await api.patch(`/admin/partners/${id}`, {
        status,
        adminNotes: status === 'approved' ? 'Approved via admin console.' : 'Reviewed via admin console.',
      });
      showToast(`Partner application marked ${status}.`, 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const updateReview = async (id, status) => {
    try {
      await api.patch(`/admin/reviews/${id}`, { status });
      showToast(`Review ${status}.`, 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleGuideVerify = async (guide) => {
    try {
      const nextVerified = guide.verificationStatus !== 'verified';
      await api.patch(`/admin/guides/${guide._id}`, {
        verificationStatus: nextVerified ? 'verified' : 'pending-verification',
        approved: nextVerified,
      });
      showToast('Guide verification status updated.', 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddDest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/destinations', {
        name: newDest.name,
        subtitle: newDest.subtitle,
        primaryCategory: newDest.primaryCategory,
        area: newDest.area,
        summary: newDest.summary,
        description: newDest.description,
        coordinates: { lat: Number(newDest.lat), lng: Number(newDest.lng) },
        image: '/images/kanyakumari-beach.jpg',
        imageAlt: newDest.name,
      });
      showToast('New Kanyakumari destination added.', 'success');
      setAddModalOpen(false);
      setNewDest({ name: '', subtitle: '', primaryCategory: 'nature', area: '', summary: '', description: '', lat: 8.1833, lng: 77.4119 });
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const removeDest = async (slug) => {
    try {
      await api.del(`/admin/destinations/${slug}`);
      showToast('Destination removed.', 'success');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <PageTransition>
      <div className="pt-28 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="gold" className="mb-2">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Console · RBAC Protected
            </Badge>
            <h1 className="font-display text-4xl text-charcoal">GUIDOO Operations</h1>
            <p className="text-xs text-charcoal-muted mt-1">
              DB mode: <strong>{analytics?.db?.mode || 'loading'}</strong> ({analytics?.db?.database || ''})
            </p>
          </div>
          <Button onClick={() => setAddModalOpen(true)} variant="primary" size="sm">
            <Plus className="h-4 w-4" /> Add Destination
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-charcoal/10">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-semibold uppercase tracking-[0.12em] transition-colors shrink-0 ${
                  tab === t.key ? 'bg-forest text-ivory' : 'text-charcoal-soft hover:bg-ivory-deep'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* Analytics */}
        {tab === 'analytics' && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Destinations', val: analytics.totals.destinations },
                { label: 'Verified Guides', val: analytics.totals.verifiedGuides },
                { label: 'Pending Partners', val: analytics.totals.pendingPartners },
                { label: 'Pending Reviews', val: analytics.totals.pendingReviews },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card">
                  <p className="font-display text-4xl text-forest">{kpi.val}</p>
                  <p className="text-xs uppercase tracking-[0.14em] text-charcoal-muted mt-1">{kpi.label}</p>
                </div>
              ))}
            </div>

            <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card">
              <h2 className="font-display text-2xl text-charcoal mb-4">Kanyakumari Destinations by Category</h2>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.destinationsByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2D9C5" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0E4D3B" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Partner Applications */}
        {tab === 'partners' && (
          <div className="space-y-4">
            {partners.length === 0 ? (
              <p className="text-sm text-charcoal-muted bg-ivory-soft rounded-2xl p-8 border border-dashed border-charcoal/20 text-center">
                No partner submissions yet. Applications submitted via the Partner Portal appear here for approval.
              </p>
            ) : (
              partners.map((p) => (
                <div key={p._id} className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-xl text-charcoal">{p.businessOrGuideName}</span>
                      <Badge variant={p.status === 'approved' ? 'success' : p.status === 'rejected' ? 'danger' : 'warning'}>
                        {p.status}
                      </Badge>
                      <span className="text-xs font-mono text-charcoal-muted">{p.trackingCode}</span>
                    </div>
                    <p className="text-xs text-charcoal-muted">
                      {p.submissionType} · {p.contactPerson} · {p.email} · {p.phone} · {p.locality}
                    </p>
                    <p className="text-sm text-charcoal-soft">{p.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button onClick={() => updatePartner(p._id, 'approved')} size="sm" variant="primary">
                      <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button onClick={() => updatePartner(p._id, 'rejected')} size="sm" variant="outline">
                      <X className="h-3.5 w-3.5" /> Reject
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Destinations CRUD */}
        {tab === 'destinations' && (
          <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 shadow-card overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-ivory-deep text-xs uppercase tracking-[0.12em] text-charcoal-soft">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Area</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/8">
                {destinations.map((d) => (
                  <tr key={d.slug}>
                    <td className="p-4 font-medium text-charcoal">{d.name}</td>
                    <td className="p-4 capitalize text-charcoal-muted">{d.primaryCategory}</td>
                    <td className="p-4 text-charcoal-muted">{d.area}</td>
                    <td className="p-4">
                      <Badge variant={d.isPublished !== false ? 'success' : 'warning'}>
                        {d.isPublished !== false ? 'Published' : 'Hidden'}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => removeDest(d.slug)} className="p-2 rounded-lg text-rose-700 hover:bg-rose-50" title="Delete destination">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Guides */}
        {tab === 'guides' && (
          <div className="space-y-4">
            {guides.length === 0 ? (
              <p className="text-sm text-charcoal-muted bg-ivory-soft rounded-2xl p-8 border border-dashed border-charcoal/20 text-center">
                No guide records yet. Approve a local-guide submission under the Partners tab to publish one.
              </p>
            ) : (
              guides.map((g) => (
                <div key={g._id} className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-5 shadow-card flex items-center justify-between gap-4">
                  <div>
                    <p className="font-display text-xl text-charcoal">{g.name}</p>
                    <p className="text-xs text-charcoal-muted">{g.location} · {(g.languages || []).join(', ')}</p>
                  </div>
                  <Button onClick={() => toggleGuideVerify(g)} size="sm" variant={g.verificationStatus === 'verified' ? 'outline' : 'primary'}>
                    {g.verificationStatus === 'verified' ? 'Set Pending' : 'Mark Verified'}
                  </Button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Reviews Moderation */}
        {tab === 'reviews' && (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-5 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-charcoal">{r.authorName}</span>
                    <Badge variant={r.status === 'approved' ? 'success' : r.status === 'rejected' ? 'danger' : 'warning'}>
                      {r.status}
                    </Badge>
                    {r.isSample && <Badge variant="gold">Sample</Badge>}
                  </div>
                  <p className="text-sm text-charcoal-muted mt-1">{r.comment}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button onClick={() => updateReview(r._id, 'approved')} size="sm" variant="primary">Approve</Button>
                  <Button onClick={() => updateReview(r._id, 'rejected')} size="sm" variant="outline">Reject</Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Destination Modal */}
        <Modal open={addModalOpen} onClose={() => setAddModalOpen(false)} title="Add Kanyakumari Destination">
          <form onSubmit={handleAddDest} className="space-y-3.5">
            <input required placeholder="Destination Name" value={newDest.name} onChange={(e) => setNewDest({ ...newDest, name: e.target.value })} className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm" />
            <input placeholder="Subtitle" value={newDest.subtitle} onChange={(e) => setNewDest({ ...newDest, subtitle: e.target.value })} className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={newDest.primaryCategory} onChange={(e) => setNewDest({ ...newDest, primaryCategory: e.target.value })} className="rounded-xl bg-ivory border border-charcoal/12 px-3 py-2.5 text-sm">
                {['beaches', 'nature', 'heritage', 'temples', 'waterfalls', 'adventure', 'culture'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input placeholder="Area / Town" value={newDest.area} onChange={(e) => setNewDest({ ...newDest, area: e.target.value })} className="rounded-xl bg-ivory border border-charcoal/12 px-3 py-2.5 text-sm" />
            </div>
            <input required placeholder="Short summary" value={newDest.summary} onChange={(e) => setNewDest({ ...newDest, summary: e.target.value })} className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm" />
            <textarea required rows={3} placeholder="Detailed description" value={newDest.description} onChange={(e) => setNewDest({ ...newDest, description: e.target.value })} className="w-full rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" step="any" placeholder="Latitude" value={newDest.lat} onChange={(e) => setNewDest({ ...newDest, lat: e.target.value })} className="rounded-xl bg-ivory border border-charcoal/12 px-3 py-2.5 text-sm" />
              <input type="number" step="any" placeholder="Longitude" value={newDest.lng} onChange={(e) => setNewDest({ ...newDest, lng: e.target.value })} className="rounded-xl bg-ivory border border-charcoal/12 px-3 py-2.5 text-sm" />
            </div>
            <Button type="submit" className="w-full">Save Destination</Button>
          </form>
        </Modal>
      </div>
    </PageTransition>
  );
}
