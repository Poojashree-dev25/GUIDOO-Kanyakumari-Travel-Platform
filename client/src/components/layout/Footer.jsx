import { Link } from 'react-router-dom';
import { Compass, MapPin, PhoneCall, ShieldAlert, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-charcoal text-ivory mt-12">
      <div className="editorial-rule" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-ivory/10">
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="h-10 w-10 rounded-xl bg-forest text-gold flex items-center justify-center border border-gold/30">
                <Compass className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-2xl tracking-[0.08em]">GUIDOO</p>
                <p className="text-[10px] uppercase tracking-[0.24em] text-gold-soft">Kanyakumari District</p>
              </div>
            </Link>
            <p className="text-sm text-ivory/75 leading-relaxed max-w-sm">
              Travel Smarter. Explore Deeper. Stay Safer. Dedicated exclusively in v1 to Kanyakumari district,
              Tamil Nadu — architected to grow thoughtfully across southern India.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-ivory/70 bg-ivory/5 border border-ivory/10 rounded-full px-3.5 py-1.5">
              <MapPin className="h-3.5 w-3.5 text-gold" />
              Launch Market: India · Tamil Nadu · Kanyakumari
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-display text-lg text-ivory mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li><Link to="/destinations" className="hover:text-gold-soft transition-colors">All Destinations</Link></li>
              <li><Link to="/destinations?category=beaches" className="hover:text-gold-soft transition-colors">Beaches</Link></li>
              <li><Link to="/destinations?category=heritage" className="hover:text-gold-soft transition-colors">Heritage & Forts</Link></li>
              <li><Link to="/destinations?category=waterfalls" className="hover:text-gold-soft transition-colors">Waterfalls & Nature</Link></li>
              <li><Link to="/destinations?category=temples" className="hover:text-gold-soft transition-colors">Temples & Culture</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="font-display text-lg text-ivory mb-4">Plan & Connect</h4>
            <ul className="space-y-2.5 text-sm text-ivory/75">
              <li><Link to="/planner" className="hover:text-gold-soft transition-colors">AI Trip Planner</Link></li>
              <li><Link to="/budget" className="hover:text-gold-soft transition-colors">Smart Budget Planner</Link></li>
              <li><Link to="/guides" className="hover:text-gold-soft transition-colors">Local Guides & Experiences</Link></li>
              <li><Link to="/partners" className="hover:text-gold-soft transition-colors">Business Partner Portal</Link></li>
              <li><Link to="/dashboard" className="hover:text-gold-soft transition-colors">Traveller Dashboard</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-display text-lg text-ivory">Quick Safety Lines</h4>
            <div className="rounded-2xl bg-forest/35 border border-ivory/10 p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ivory/80">Police Control Room</span>
                <a href="tel:100" className="font-semibold text-gold-soft inline-flex items-center gap-1 hover:underline">
                  <PhoneCall className="h-3.5 w-3.5" /> 100
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ivory/80">Ambulance / Medical</span>
                <a href="tel:108" className="font-semibold text-gold-soft inline-flex items-center gap-1 hover:underline">
                  <PhoneCall className="h-3.5 w-3.5" /> 108
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ivory/80">Disaster Helpline</span>
                <a href="tel:1077" className="font-semibold text-gold-soft inline-flex items-center gap-1 hover:underline">
                  <PhoneCall className="h-3.5 w-3.5" /> 1077
                </a>
              </div>
              <Link
                to="/safety"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-ivory pt-2 border-t border-ivory/10 hover:text-gold-soft transition-colors"
              >
                Full safety directory <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ivory/55">
          <p className="inline-flex items-start gap-2 max-w-2xl leading-relaxed">
            <ShieldAlert className="h-4 w-4 text-gold/80 shrink-0 mt-0.5" />
            <span>
              Transparency note: Opening hours, ticket tariffs, and budget figures are marked as indicative unless
              officially verified. GUIDOO does not dispatch emergency services.
            </span>
          </p>
          <p className="shrink-0">© {new Date().getFullYear()} GUIDOO · Kanyakumari MVP</p>
        </div>
      </div>
    </footer>
  );
}
