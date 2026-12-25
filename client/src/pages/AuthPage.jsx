import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import PageTransition from '../components/layout/PageTransition';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const user = await login(form.email, form.password);
        showToast(`Welcome back, ${user.name}!`, 'success');
        navigate(user.role === 'admin' ? '/admin' : '/dashboard');
      } else {
        const user = await register(form);
        showToast(`Account created! Welcome to GUIDOO, ${user.name}.`, 'success');
        navigate('/dashboard');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="pt-28 pb-20 px-4 flex items-center justify-center min-h-[85vh]">
        <div className="w-full max-w-md rounded-editorial bg-ivory-soft border border-charcoal/10 shadow-editorial p-8 space-y-6">
          <div className="text-center space-y-2">
            <span className="mx-auto h-12 w-12 rounded-2xl bg-forest text-gold flex items-center justify-center">
              <Compass className="h-6 w-6" />
            </span>
            <h1 className="font-display text-3xl text-charcoal">
              {mode === 'login' ? 'Welcome Back' : 'Join GUIDOO'}
            </h1>
            <p className="text-sm text-charcoal-muted">
              {mode === 'login'
                ? 'Access your saved Kanyakumari destinations and itineraries.'
                : 'Create a free traveller account for Kanyakumari planning.'}
            </p>
          </div>

          <div className="grid grid-cols-2 rounded-full bg-ivory-deep p-1 border border-charcoal/10">
            <button
              onClick={() => setMode('login')}
              className={`rounded-full py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                mode === 'login' ? 'bg-forest text-ivory' : 'text-charcoal-soft'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('register')}
              className={`rounded-full py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                mode === 'register' ? 'bg-forest text-ivory' : 'text-charcoal-soft'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="relative">
                <User className="h-4 w-4 text-forest absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="text"
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl bg-ivory border border-charcoal/12 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
              </div>
            )}
            <div className="relative">
              <Mail className="h-4 w-4 text-forest absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl bg-ivory border border-charcoal/12 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
              />
            </div>
            <div className="relative">
              <Lock className="h-4 w-4 text-forest absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                required
                minLength={8}
                type="password"
                placeholder="Password (min. 8 characters)"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-xl bg-ivory border border-charcoal/12 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Free Account'}
            </Button>
          </form>

          <p className="text-[11px] text-charcoal-muted text-center">
            Admin console access uses the bootstrap admin credentials configured in your server environment file (`.env`).
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
