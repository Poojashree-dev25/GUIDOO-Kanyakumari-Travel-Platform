import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Compass, User, ShieldCheck, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { label: 'Destinations', to: '/destinations' },
  { label: 'Trip Planner', to: '/planner' },
  { label: 'Budget', to: '/budget' },
  { label: 'Guides', to: '/guides' },
  { label: 'Safety', to: '/safety' },
  { label: 'Partners', to: '/partners' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isHome = pathname === '/';
  const transparent = isHome && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        transparent
          ? 'bg-gradient-to-b from-charcoal/70 via-charcoal/35 to-transparent text-ivory py-4'
          : 'bg-ivory/95 backdrop-blur-md text-charcoal border-b border-charcoal/10 shadow-[0_6px_30px_-20px_rgba(14,77,59,0.28)] py-3'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <span
            className={`h-9 w-9 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
              transparent ? 'bg-ivory/15 border border-gold/50 text-gold-soft' : 'bg-forest text-gold'
            }`}
          >
            <Compass className="h-5 w-5 stroke-[1.8]" />
          </span>
          <div className="leading-none">
            <span className="font-display text-xl font-semibold tracking-[0.08em] block">GUIDOO</span>
            <span
              className={`text-[9px] uppercase tracking-[0.26em] font-medium block mt-0.5 ${
                transparent ? 'text-ivory/80' : 'text-forest/75'
              }`}
            >
              Kanyakumari
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `relative px-3.5 py-2 text-sm font-medium rounded-full transition-colors duration-200 ${
                  isActive
                    ? transparent
                      ? 'text-gold-soft bg-ivory/10'
                      : 'text-forest bg-forest/8'
                    : transparent
                      ? 'text-ivory/90 hover:text-ivory hover:bg-ivory/10'
                      : 'text-charcoal-soft hover:text-forest hover:bg-forest/5'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop right actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] px-3 py-2 rounded-full border transition-colors ${
                    transparent
                      ? 'border-gold/50 text-gold-soft hover:bg-gold/15'
                      : 'border-gold/50 text-charcoal bg-gold/15 hover:bg-gold/25'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className={`inline-flex items-center gap-2 text-sm font-medium px-3.5 py-2 rounded-full transition-colors ${
                  transparent ? 'text-ivory hover:bg-ivory/10' : 'text-charcoal hover:bg-ivory-deep'
                }`}
              >
                <User className="h-4 w-4" />
                <span className="max-w-[110px] truncate">{user.name?.split(' ')[0]}</span>
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className={`p-2 rounded-full transition-colors ${
                  transparent ? 'text-ivory/80 hover:bg-ivory/10' : 'text-charcoal-muted hover:bg-ivory-deep'
                }`}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className={`text-sm font-medium px-4 py-2 rounded-full transition-colors ${
                transparent ? 'text-ivory hover:bg-ivory/10' : 'text-charcoal hover:bg-ivory-deep'
              }`}
            >
              Sign in
            </Link>
          )}
          <Link
            to="/planner"
            className="inline-flex items-center gap-1.5 rounded-full bg-terracotta hover:bg-terracotta-dark text-ivory text-sm font-medium px-5 py-2.5 shadow-card transition-all duration-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Plan My Trip
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          className={`lg:hidden p-2 rounded-xl transition-colors ${
            transparent ? 'text-ivory hover:bg-ivory/15' : 'text-charcoal hover:bg-ivory-deep'
          }`}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-ivory border-b border-charcoal/10 text-charcoal"
          >
            <div className="px-4 py-5 space-y-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `block px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                      isActive ? 'bg-forest text-ivory' : 'text-charcoal hover:bg-ivory-deep'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="pt-3 mt-3 border-t border-charcoal/10 space-y-2">
                {user ? (
                  <>
                    <Link to="/dashboard" className="block px-4 py-2.5 rounded-xl text-sm font-medium bg-ivory-deep">
                      Dashboard ({user.name})
                    </Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="block px-4 py-2.5 rounded-xl text-sm font-medium bg-gold/20 text-charcoal">
                        Admin Console
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-terracotta-dark hover:bg-terracotta/10"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/auth"
                    className="block text-center px-4 py-3 rounded-full border border-forest/30 text-forest font-medium"
                  >
                    Sign in / Create Account
                  </Link>
                )}
                <Link
                  to="/planner"
                  className="block text-center px-4 py-3 rounded-full bg-terracotta text-ivory font-medium"
                >
                  Plan My Trip
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
