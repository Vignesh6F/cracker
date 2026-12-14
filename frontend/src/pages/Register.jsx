import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiMessage } from '../services/api';
import usePageMeta from '../hooks/usePageMeta';
import { safeRedirect } from '../utils/navigation';

export default function Register() {
  const { user, loading, register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Create an account — Agniya Crackers',
    description: 'Create an Agniya account to save your festive cart, apply coupons, track orders and manage addresses.',
  });

  const redirect = safeRedirect(searchParams.get('redirect'));

  if (!loading && user) return <Navigate to={redirect} replace />;

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('The passwords do not match.');
      return;
    }
    if (!accepted) {
      setError('Please accept the terms and the eligibility statement.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.replace(/\D/g, '').slice(0, 10),
        password: form.password,
      });
      push('Your account is ready.');
      navigate(redirect, { replace: true });
    } catch (apiError) {
      setError(apiMessage(apiError, 'Could not create the account. Check your details and try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account."
      subtitle="A few details, and your festive cart can follow you across devices."
      footer={
        <p>
          Already have an account?{' '}
          <Link to={`/login${redirect !== '/account' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`} className="font-bold text-maroon-800 hover:text-gold-700">
            Sign in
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
          <label className="label" htmlFor="register-name">
            Full name
          </label>
          <input
            id="register-name"
            className="input"
            value={form.name}
            onChange={update('name')}
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            autoFocus
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="register-email">
              Email address
            </label>
            <input
              id="register-email"
              type="email"
              className="input"
              value={form.email}
              onChange={update('email')}
              required
              autoComplete="email"
            />
          </div>
          <div>
            <label className="label" htmlFor="register-phone">
              Mobile <span className="font-normal normal-case tracking-normal">(optional)</span>
            </label>
            <input
              id="register-phone"
              className="input"
              value={form.phone}
              onChange={(event) =>
                update('phone')({
                  target: { value: event.target.value.replace(/\D/g, '').slice(0, 10) },
                })
              }
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              autoComplete="tel-national"
            />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="register-password">
            Password
          </label>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              className="input pr-11"
              value={form.password}
              onChange={update('password')}
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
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
          <p className="mt-1.5 text-[10px] text-ink-400">
            At least 8 characters, including a letter and a number.
          </p>
        </div>

        <div>
          <label className="label" htmlFor="register-confirm">
            Confirm password
          </label>
          <input
            id="register-confirm"
            type={showPassword ? 'text' : 'password'}
            className="input"
            value={form.confirm}
            onChange={update('confirm')}
            required
            autoComplete="new-password"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-ink-900/10 bg-cream-50 px-3 py-2.5 text-[10.5px] leading-relaxed text-ink-600">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-ink-300 text-maroon-800 focus:ring-gold-500"
          />
          <span>
            I accept the{' '}
            <Link to="/safety#terms" className="font-bold text-maroon-800 underline underline-offset-2">
              terms of use
            </Link>{' '}
            and confirm that I am legally eligible to purchase fireworks. I will follow all applicable
            local rules and safety instructions.
          </span>
        </label>

        <button type="submit" className="btn-dark w-full" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          Create account
        </button>
      </form>
    </AuthShell>
  );
}
