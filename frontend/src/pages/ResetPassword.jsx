import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { useToast } from '../context/ToastContext';
import { apiMessage } from '../services/api';
import authService from '../services/authService';
import usePageMeta from '../hooks/usePageMeta';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { push } = useToast();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  usePageMeta({
    title: 'Set a new password — Agniya Crackers',
    description: 'Choose a new password for your Agniya account.',
  });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('The passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await authService.resetPassword({ token: token.trim(), password: form.password });
      setDone(true);
      push(data.message || 'Password reset.');
    } catch (apiError) {
      setError(apiMessage(apiError, 'This reset link may be invalid or expired.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title={done ? 'Password updated.' : 'Choose a new password.'}
      subtitle={
        done
          ? 'Your password has been reset. Sign in with your new password to continue.'
          : 'Use the link from your reset email. Choose a password you have not used elsewhere.'
      }
      footer={
        <p>
          <Link to="/login" className="font-bold text-maroon-800 hover:text-gold-700">
            Back to sign in
          </Link>
        </p>
      }
    >
      {done ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            Password reset successfully. You can now sign in.
          </div>
          <button type="button" onClick={() => navigate('/login')} className="btn-dark w-full">
            Continue to sign in
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3.5" noValidate>
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="label" htmlFor="reset-token">
              Reset token
            </label>
            <input
              id="reset-token"
              className="input font-mono text-xs"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              required
              placeholder="Paste the token from your reset email"
            />
            <p className="mt-1.5 text-[10px] text-ink-400">
              The token is usually filled in automatically from the reset link.
            </p>
          </div>

          <div>
            <label className="label" htmlFor="reset-password">
              New password
            </label>
            <div className="relative">
              <input
                id="reset-password"
                type={showPassword ? 'text' : 'password'}
                className="input pr-11"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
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
            <label className="label" htmlFor="reset-confirm">
              Confirm new password
            </label>
            <input
              id="reset-confirm"
              type={showPassword ? 'text' : 'password'}
              className="input"
              value={form.confirm}
              onChange={(event) => setForm((current) => ({ ...current, confirm: event.target.value }))}
              required
              autoComplete="new-password"
            />
          </div>

          <button type="submit" className="btn-dark w-full" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Update password
          </button>
        </form>
      )}
    </AuthShell>
  );
}
