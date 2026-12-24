import { useState, FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import type { AuthTokens } from '@ss/shared';

export function SignupPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = (location.state as { from?: string } | null)?.from ?? '/feed';
  const { login } = useAuth();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post<{ data: AuthTokens }>('/auth/signup', form);
      login(res.data.data);
      navigate(returnTo, { replace: true });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: { message?: string } } } })
        ?.response?.data?.error?.message ?? 'Signup failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 gradient-brand flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-72 h-72 rounded-full bg-white" />
          <div className="absolute bottom-10 left-10 w-56 h-56 rounded-full bg-white" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <span className="text-white font-black text-2xl leading-none">S</span>
            </div>
            <span className="text-white font-black text-xl tracking-tight">Sindhishohrat</span>
          </div>
        </div>
        <div className="relative z-10 space-y-4">
          <h2 className="text-3xl font-bold text-white leading-snug">
            Join the global<br />Sindhi professional<br />community today.
          </h2>
          <p className="text-blue-100 text-sm leading-relaxed">
            Connect with professionals, share your expertise, and grow your network across the world.
          </p>
        </div>
        <p className="relative z-10 text-blue-200 text-xs">© 2026 Sindhishohrat</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-[#EEF2F8]">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center">
              <span className="text-white font-black text-xl leading-none">S</span>
            </div>
            <span className="font-black text-xl text-slate-900">Sindhishohrat</span>
          </div>

          <div className="card p-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Create your account</h1>
            <p className="text-slate-500 text-sm mb-7">Make the most of your professional life</p>

            {error && (
              <div className="mb-5 rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">First name</label>
                  <input type="text" required value={form.firstName} onChange={set('firstName')} className="input-field" placeholder="Ravi" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Last name</label>
                  <input type="text" required value={form.lastName} onChange={set('lastName')} className="input-field" placeholder="Kumar" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                <input type="email" required value={form.email} onChange={set('email')} className="input-field" placeholder="you@example.com" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password <span className="font-normal text-slate-400">(8+ chars)</span></label>
                <input type="password" required minLength={8} value={form.password} onChange={set('password')} className="input-field" placeholder="••••••••" />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full gradient-brand text-white font-bold py-3 rounded-xl text-sm transition-opacity hover:opacity-90 disabled:opacity-60 shadow-lg shadow-blue-200 mt-2"
              >
                {loading ? 'Creating account…' : 'Agree & Join'}
              </button>
            </form>

            <p className="mt-4 text-xs text-slate-400 text-center leading-relaxed">
              By joining you agree to our terms and privacy policy.
            </p>

            <div className="mt-5 pt-4 border-t border-slate-100 text-center">
              <p className="text-sm text-slate-500">
                Already a member?{' '}
                <Link to="/login" className="text-blue-700 font-bold hover:underline">Sign in</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
