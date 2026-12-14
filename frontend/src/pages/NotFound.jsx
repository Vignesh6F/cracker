import { Link } from 'react-router-dom';
import { ArrowRight, Home, Search } from 'lucide-react';
import usePageMeta from '../hooks/usePageMeta';

export default function NotFound() {
  usePageMeta({
    title: 'Page not found — Agniya Crackers',
    description: 'The page you are looking for could not be found.',
  });

  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-0 bg-navy-glow" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl" />
      <div className="container-x relative text-center">
        <p className="font-display text-7xl font-semibold text-gold-500/40 sm:text-9xl">404</p>
        <h1 className="mt-3 text-3xl sm:text-4xl">
          This page has <span className="italic text-maroon-800">wandered off.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-500">
          The link may be old, or the page may have moved. Let’s get you back to something worth
          celebrating.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Link to="/" className="btn-gold btn-sm">
            <Home className="h-3.5 w-3.5" /> Back home
          </Link>
          <Link to="/catalogue" className="btn-outline btn-sm">
            <Search className="h-3.5 w-3.5" /> Browse the catalogue
          </Link>
        </div>
        <p className="mt-8 text-[10px] text-ink-400">
          Need help?{' '}
          <Link to="/safety" className="font-bold text-maroon-800 underline underline-offset-2">
            Safety &amp; legal
          </Link>{' '}
          or{' '}
          <a
            href="mailto:hello@agniya.example"
            className="font-bold text-maroon-800 underline underline-offset-2"
          >
            email the store
          </a>
          <ArrowRight className="ml-1 inline h-3 w-3" />
        </p>
      </div>
    </section>
  );
}
