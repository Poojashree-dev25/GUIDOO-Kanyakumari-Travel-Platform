import { useEffect, useState, useMemo } from 'react';
import { ShieldAlert, PhoneCall, Hospital, ShieldCheck, Share2, Copy, Check, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import KanyakumariMap from '../components/map/KanyakumariMap';
import PageTransition from '../components/layout/PageTransition';

export default function SafetyPage() {
  const { showToast } = useToast();
  const [resources, setResources] = useState([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const [sharingConsent, setSharingConsent] = useState(false);
  const [coords, setCoords] = useState(null);
  const [locError, setLocError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setApiError('');
    api
      .get('/safety')
      .then((res) => {
        setResources(res.data || []);
        setDisclaimer(res.disclaimer || '');
      })
      .catch((err) => {
        setResources([]);
        setApiError(err.message || 'Unable to load safety resources from port 5055.');
      })
      .finally(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    const map = { helpline: [], hospital: [], police: [], fire: [], administration: [], precaution: [] };
    resources.forEach((r) => {
      if (map[r.type]) map[r.type].push(r);
    });
    return map;
  }, [resources]);

  const mapMarkers = useMemo(
    () =>
      resources
        .filter((r) => r.coordinates?.lat && r.coordinates?.lng)
        .map((r) => ({
          id: r._id,
          name: r.name,
          subtitle: r.area,
          phone: r.phone,
          coordinates: r.coordinates,
          color: r.type === 'hospital' ? '#C65A3A' : r.type === 'fire' ? '#D4AF37' : '#0E4D3B',
        })),
    [resources]
  );

  const captureLocation = () => {
    setLocError('');
    if (!sharingConsent) {
      showToast('Please tick the consent box before reading your device location.', 'info');
      return;
    }
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          timestamp: new Date().toLocaleTimeString(),
        });
        showToast('Location captured locally in your browser (not stored on our servers).', 'success');
      },
      (err) => {
        setLocError(err.message || 'Location permission was declined.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const shareLink = coords
    ? `https://www.openstreetmap.org/?mlat=${coords.lat.toFixed(6)}&mlon=${coords.lng.toFixed(6)}#map=16/${coords.lat.toFixed(6)}/${coords.lng.toFixed(6)}`
    : '';

  const copyShare = async () => {
    if (!shareLink) return;
    await navigator.clipboard.writeText(
      `My current location (shared via GUIDOO Kanyakumari safety helper): ${shareLink}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    showToast('Location link copied to clipboard.', 'success');
  };

  return (
    <PageTransition>
      <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-9">
        {apiError && (
          <div className="rounded-2xl bg-amber-50 border border-amber-300 px-5 py-3.5 text-sm text-amber-950">
            <strong>API Error:</strong> {apiError} — confirm the backend is running on port <code className="font-mono text-xs">5055</code>.
          </div>
        )}
        {/* Header + Honest Disclaimer */}
        <div className="space-y-4 max-w-3xl">
          <Badge variant="gold">
            <ShieldCheck className="h-3.5 w-3.5" /> Kanyakumari Travel Safety
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl text-charcoal leading-tight">
            Official Contacts & Practical Precautions
          </h1>
          <p className="text-charcoal-muted leading-relaxed">
            Compiled from official public directories (`kanniyakumari.nic.in` and `tn.gov.in`) to keep essential
            Kanyakumari district helplines close at hand.
          </p>
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-5 flex items-start gap-3 text-sm text-amber-950">
          <AlertTriangle className="h-5 w-5 text-terracotta shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Important Notice:</strong>{' '}
            {disclaimer ||
              'GUIDOO provides publicly listed official emergency directory information and optional location-sharing links. GUIDOO does not guarantee safety or provide emergency-response dispatch services. Always dial official emergency numbers directly (100 / 108 / 101).'}
          </p>
        </div>

        {/* Emergency Helplines */}
        <section className="space-y-5">
          <h2 className="font-display text-3xl text-charcoal">24/7 Emergency Helplines</h2>
          {loading ? (
            <p className="text-sm text-charcoal-muted">Loading official numbers…</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {grouped.helpline.map((item) => (
                <a
                  key={item._id}
                  href={`tel:${item.phone}`}
                  className="rounded-editorial bg-charcoal text-ivory p-6 shadow-card border border-gold/20 hover:border-gold transition-colors flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display text-4xl text-gold-soft">{item.phone}</span>
                    <PhoneCall className="h-5 w-5 text-ivory/60" />
                  </div>
                  <div className="mt-4">
                    <h3 className="font-medium text-base text-ivory">{item.name}</h3>
                    <p className="text-xs text-ivory/70 mt-1">{item.description}</p>
                    <p className="text-[10px] text-ivory/45 mt-2 uppercase tracking-[0.12em]">{item.sourceLabel}</p>
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>

        {/* Map + Consent-based Location Sharing */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-3">
            <h2 className="font-display text-3xl text-charcoal">Key Police Stations & Hospital Map</h2>
            <KanyakumariMap
              markers={[
                ...mapMarkers,
                ...(coords
                  ? [{ id: 'me', name: 'Your Shared Location', subtitle: `Captured at ${coords.timestamp}`, coordinates: coords, color: '#2563EB', orderLabel: '★' }]
                  : []),
              ]}
              height="380px"
            />
            <p className="text-xs text-charcoal-muted">
              Green pins: Police stations · Terracotta pin: Kanyakumari Govt. Medical College Hospital · Gold pin: Fire station.
            </p>
          </div>

          <div className="lg:col-span-4 rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2.5 text-forest">
              <Share2 className="h-5 w-5" />
              <h3 className="font-display text-2xl text-charcoal">Optional Location Share</h3>
            </div>
            <p className="text-sm text-charcoal-muted leading-relaxed">
              Generate a quick OpenStreetMap link to share with a trusted friend or family member. Your coordinates are
              read only inside your browser and are never stored on GUIDOO servers.
            </p>
            <label className="flex items-start gap-2.5 text-xs text-charcoal-soft cursor-pointer bg-ivory p-3 rounded-xl border border-charcoal/10">
              <input
                type="checkbox"
                checked={sharingConsent}
                onChange={(e) => setSharingConsent(e.target.checked)}
                className="mt-0.5 accent-forest"
              />
              <span>I consent to my browser reading my current coordinates solely to create a copyable map link.</span>
            </label>
            <Button onClick={captureLocation} variant="primary" className="w-full">
              Get My Current Location Link
            </Button>
            {locError && <p className="text-xs text-rose-700">{locError}</p>}
            {coords && (
              <div className="rounded-xl bg-forest/8 border border-forest/20 p-4 space-y-2">
                <p className="text-xs font-semibold text-forest">Captured at {coords.timestamp}</p>
                <p className="text-xs font-mono text-charcoal-soft break-all">{shareLink}</p>
                <Button onClick={copyShare} variant="outline" size="sm" className="w-full">
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Copy Shareable Link'}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Police & Hospitals Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <section className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card space-y-4">
            <h2 className="font-display text-2xl text-charcoal flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-forest" /> Key Police Stations
            </h2>
            <div className="divide-y divide-charcoal/8">
              {grouped.police.map((p) => (
                <div key={p._id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-charcoal">{p.name}</p>
                    <p className="text-xs text-charcoal-muted">{p.area} {p.description ? `· ${p.description}` : ''}</p>
                  </div>
                  <a href={`tel:${p.phone.replace(/[^0-9]/g, '')}`} className="text-xs font-semibold text-forest shrink-0 hover:underline">
                    {p.phone}
                  </a>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <div className="rounded-editorial bg-ivory-soft border border-charcoal/10 p-6 shadow-card space-y-4">
              <h2 className="font-display text-2xl text-charcoal flex items-center gap-2.5">
                <Hospital className="h-5 w-5 text-terracotta" /> Hospital, Fire & Admin Lines
              </h2>
              <div className="divide-y divide-charcoal/8">
                {[...grouped.hospital, ...grouped.fire, ...grouped.administration].map((h) => (
                  <div key={h._id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-sm text-charcoal">{h.name}</p>
                      <p className="text-xs text-charcoal-muted">{h.area} · {h.description}</p>
                    </div>
                    <a href={`tel:${h.phone.replace(/[^0-9]/g, '')}`} className="text-xs font-semibold text-terracotta shrink-0 hover:underline">
                      {h.phone}
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-editorial bg-ivory-deep/75 border border-charcoal/10 p-6 space-y-3">
              <h2 className="font-display text-2xl text-charcoal flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-gold-dark" /> Field Precautions
              </h2>
              <div className="space-y-3">
                {grouped.precaution.map((tip) => (
                  <div key={tip._id}>
                    <p className="text-sm font-semibold text-charcoal">{tip.name}</p>
                    <p className="text-xs text-charcoal-muted leading-relaxed">{tip.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}
