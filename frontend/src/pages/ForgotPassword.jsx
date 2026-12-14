import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Loader2, Mail } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { apiMessage } from '../services/api';
import authService from '../services/authService';
import usePageMeta from '../hooks/usePageMeta';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Forgot password — Agniya Crackers',
    description: 'Request a secure password reset link for your Agniya account.',
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    setPreview(null);
    try {
      const data = await authService.forgotPassword(email.trim());
      setMessage(data.message);
      if (data.resetToken) {
        setPreview({ token: data.resetToken, url: data.previewUrl });
      }
    } catch (apiError) {
      setError(apiMessage(apiError, 'Could not request a reset link right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password."
      subtitle="Enter the email address on your account and we’ll send a reset link if one exists."
      footer={
        <p>
          Remembered it?{' '}
          <Link to="/login" className="font-bold text-maroon-800 hover:text-gold-700">
            Back to sign in
          </Link>
        </p>
      }
    >
      {message ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            {message}
          </div>

          {preview?.token && (
            <div className="rounded-xl border border-gold-300/70 bg-gold-50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-gold-800">
                Development preview
              </p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-gold-800/90">
                Email delivery is stubbed in this environment. Use the link below to continue. This
                preview is never returned in production.
              </p>
              <Link
                to={`/reset-password?token=${preview.token}`}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-maroon-800 underline underline-offset-2"
              >
                Open the reset page <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <button type="button" onClick={() => setMessage('')} className="btn-outline btn-sm w-full">
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3.5" noValidate>
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}
          <div>
            <label className="label" htmlFor="forgot-email">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                id="forgot-email"
                type="email"
                className="input pl-10"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                autoFocus
              />
            </div>
          </div>
          <button type="submit" className="btn-dark w-full" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Send reset link
          </button>
        </form>
      )}
    </AuthShell>
  );
}
