import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Calendar, User, Trash2, Sparkles, History } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../lib/constants';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DestinationCard from '../components/ui/DestinationCard';
import PageTransition from '../components/layout/PageTransition';

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState({ savedDestinations: [], itineraries: [], tripHistory: [] });
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', preferredStyle: 'balanced' });
  const [savingProfile, setSavingProfile] = useState(false);

  const loadDashboard = () => {
    setLoading(true);
    api
      .get('/user/dashboard')
      .then((res) => {
        setData(res.data);
        setProfileForm({
          name: res.data.user?.name || '',
          phone: res.data.user?.phone || '',
          preferredStyle: res.data.user?.preferredStyle || 'balanced',
        });
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) loadDashboard();
  }, [user]);

  const deleteItinerary = async (id) => {
    try {
      await api.del(`/trips/saved/${id}`);
      showToast('Itinerary removed.', 'success');
      loadDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/user/profile', profileForm);
      await refreshUser();
      showToast('Profile updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  if (!user) {
    return (
      <div className="pt-36 pb-20 text-center max-w-lg mx-auto px-4 space-y-4">
        <h1 className="font-display text-3xl text-charcoal">Sign In to View Your Dashboard</h1>
        <p className="text-sm text-charcoal-muted">Save Kanyakumari destinations, itineraries, and profile preferences.</p>
        <Button to="/auth" variant="primary">Sign In / Register</Button>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="pt-28 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="forest" className="mb-2">Traveller Dashboard</Badge>
            <h1 className="font-display text-4xl text-charcoal">Hello, {user.name}</h1>
            <p className="text-sm text-charcoal-muted mt-1">{user.email} · Role: {user.role}</p>
          </div>
          <Button to="/planner" variant="terracotta">
            <Sparkles className="h-4 w-4" /> Plan New Trip
          </Button>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card">
            <Heart className="h-5 w-5 text-terracotta mb-2" />
            <p className="font-display text-3xl text-charcoal">{data.savedDestinations.length}</p>
            <p className="text-xs text-charcoal-muted uppercase tracking-[0.14em] mt-1">Saved Destinations</p>
          </div>
          <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card">
            <Calendar className="h-5 w-5 text-forest mb-2" />
            <p className="font-display text-3xl text-charcoal">{data.itineraries.length}</p>
            <p className="text-xs text-charcoal-muted uppercase tracking-[0.14em] mt-1">Saved Itineraries</p>
          </div>
          <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card">
            <History className="h-5 w-5 text-gold-dark mb-2" />
            <p className="font-display text-3xl text-charcoal">{data.tripHistory.length}</p>
            <p className="text-xs text-charcoal-muted uppercase tracking-[0.14em] mt-1">Completed Trips</p>
          </div>
        </div>

        {/* Saved Itineraries */}
        <section className="space-y-4">
          <h2 className="font-display text-3xl text-charcoal">Saved Itineraries</h2>
          {loading ? (
            <p className="text-sm text-charcoal-muted">Loading…</p>
          ) : data.itineraries.length === 0 ? (
            <div className="rounded-editorial bg-ivory-soft border border-dashed border-charcoal/20 p-8 text-center space-y-3">
              <p className="text-sm text-charcoal-muted">No itineraries saved yet. Generate your first Kanyakumari plan!</p>
              <Button to="/planner" variant="outline" size="sm">Open Trip Planner</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.itineraries.map((it) => (
                <div key={it._id} className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="forest">{it.durationDays} Day(s) · {it.travellers} pax</Badge>
                      <h3 className="font-display text-2xl text-charcoal mt-2">{it.title}</h3>
                    </div>
                    <button
                      onClick={() => deleteItinerary(it._id)}
                      aria-label="Delete itinerary"
                      className="p-2 rounded-lg text-charcoal-muted hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-charcoal-muted">
                    Start: {it.startingLocation} {it.startDate ? `· ${it.startDate}` : ''} · Est.{' '}
                    <strong className="text-forest">{formatINR(it.estimatedBudget?.totalGroupINR)}</strong>
                  </p>
                  <div className="text-xs text-charcoal-soft space-y-1 pt-2 border-t border-charcoal/8">
                    {(it.days || []).slice(0, 3).map((d) => (
                      <p key={d.dayNumber}>
                        <strong>Day {d.dayNumber}:</strong> {d.theme} ({d.activities?.length || 0} stops)
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Saved Destinations */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl text-charcoal">Saved Destinations</h2>
            <Link to="/destinations" className="text-xs font-semibold uppercase tracking-[0.12em] text-forest hover:underline">
              Explore more →
            </Link>
          </div>
          {data.savedDestinations.length === 0 ? (
            <div className="rounded-editorial bg-ivory-soft border border-dashed border-charcoal/20 p-8 text-center">
              <p className="text-sm text-charcoal-muted">Click the heart icon on any Kanyakumari destination to bookmark it here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.savedDestinations.map((dest) => (
                <DestinationCard key={dest.slug} destination={dest} />
              ))}
            </div>
          )}
        </section>

        {/* Profile Form */}
        <section className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 sm:p-8 shadow-card max-w-2xl space-y-4">
          <h2 className="font-display text-2xl text-charcoal flex items-center gap-2">
            <User className="h-5 w-5 text-forest" /> Traveller Profile
          </h2>
          <form onSubmit={saveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              placeholder="Name"
              className="rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
            />
            <input
              type="tel"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              placeholder="Phone (optional)"
              className="rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm"
            />
            <select
              value={profileForm.preferredStyle}
              onChange={(e) => setProfileForm({ ...profileForm, preferredStyle: e.target.value })}
              className="rounded-xl bg-ivory border border-charcoal/12 px-4 py-2.5 text-sm capitalize sm:col-span-2"
            >
              {['balanced', 'relaxed', 'adventure', 'heritage', 'family', 'budget'].map((s) => (
                <option key={s} value={s}>Preferred style: {s}</option>
              ))}
            </select>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? 'Saving…' : 'Update Profile'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </PageTransition>
  );
}
