import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiMessage } from '../services/api';
import usePageMeta from '../hooks/usePageMeta';
import { safeRedirect } from '../utils/navigation';

export default function Login() {
  const { user, loading, login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Sign in — Agniya Crackers',
    description: 'Sign in to save your cart, apply coupons, track orders and manage saved addresses.',
  });

  const redirect = safeRedirect(searchParams.get('redirect'));

  if (!loading && user) return <Navigate to={redirect} replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      push('Signed in. Welcome back.');
      navigate(redirect, { replace: true });
    } catch (apiError) {
      setError(apiMessage(apiError, 'Could not sign in. Check your details and try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back."
      subtitle="Sign in to pick up your cart, apply coupons and follow your orders."
      footer={
        <p>
          New to Agniya?{' '}
          <Link to={`/register${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="font-bold text-maroon-800 hover:text-gold-700">
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={submit} className="space-y-3.5" noValidate>
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="label" htmlFor="login-email">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            className="input"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            required
            autoComplete="email"
            autoFocus
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="login-password">
              Password
            </label>
            <Link to="/forgot-password" className="mb-1.5 text-[10px] font-bold text-maroon-800 hover:text-gold-700">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className="input pr-11"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 hover:text-ink-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" className="btn-dark w-full" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
          Sign in
        </button>
      </form>
    </AuthShell>
  );
}
