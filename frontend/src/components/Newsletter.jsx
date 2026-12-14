import { useState } from 'react';
import { CheckCircle2, Loader2, Send, Sparkles } from 'lucide-react';
import { newsletterService } from '../services/systemService';
import { apiMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function Newsletter({ className = '' }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const { push } = useToast();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      setMessage('Enter a valid email address.');
      return;
    }
    setStatus('loading');
    try {
      const data = await newsletterService.subscribe(email.trim());
      setStatus('success');
      setMessage(data.message);
      setEmail('');
      push(data.message);
    } catch (error) {
      setStatus('error');
      setMessage(apiMessage(error, 'Could not subscribe right now.'));
    }
  };

  return (
    <section className={`container-x ${className}`}>
      <div className="relative overflow-hidden rounded-[2rem] bg-ink-900 px-6 py-12 shadow-lift sm:px-10 sm:py-14 lg:px-16">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-maroon-600/25 blur-3xl" />
        <div className="pointer-events-none absolute inset-y-0 right-10 hidden w-px bg-gradient-to-b from-transparent via-gold-500/30 to-transparent lg:block" />
        <Sparkles className="pointer-events-none absolute right-16 top-10 hidden h-8 w-8 text-gold-400/50 lg:block" />
        <Sparkles className="pointer-events-none absolute right-32 bottom-12 hidden h-4 w-4 text-gold-300/40 lg:block" />

        <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="eyebrow text-gold-300">The festive letter</p>
            <h2 className="mt-3 max-w-lg text-3xl leading-tight text-cream-50 sm:text-4xl">
              Early access to the <span className="gold-text">Diwali edit</span>
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-cream-200/65">
              New collections, considered gifting ideas and seasonal offers — a short note, only
              when it is worth your time.
            </p>
          </div>

          <div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row" noValidate>
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (status !== 'loading') {
                    setStatus('idle');
                    setMessage('');
                  }
                }}
                placeholder="you@example.com"
                autoComplete="email"
                className="h-12 flex-1 rounded-full border border-cream-100/15 bg-white/[0.06] px-5 text-sm text-cream-50 placeholder:text-cream-200/40 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-500/30"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="btn-gold h-12 shrink-0"
              >
                {status === 'loading' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Subscribe
              </button>
            </form>
            <div className="mt-3 min-h-[20px] text-xs" aria-live="polite">
              {status === 'success' && (
                <p className="flex items-start gap-1.5 text-emerald-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {message}
                </p>
              )}
              {status === 'error' && <p className="text-rose-300">{message}</p>}
              {status === 'idle' && (
                <p className="text-cream-200/40">No spam. Unsubscribe anytime.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
