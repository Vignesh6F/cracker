import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const TONE = {
  success: {
    icon: CheckCircle2,
    wrap: 'border-emerald-200 bg-white',
    iconWrap: 'bg-emerald-50 text-emerald-600',
  },
  error: {
    icon: AlertTriangle,
    wrap: 'border-rose-200 bg-white',
    iconWrap: 'bg-rose-50 text-rose-600',
  },
  info: {
    icon: Info,
    wrap: 'border-ink-200 bg-white',
    iconWrap: 'bg-ink-50 text-ink-600',
  },
};

let counter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const push = useCallback(
    (message, type = 'success', duration = 4200) => {
      if (!message) return;
      counter += 1;
      const id = `toast-${counter}`;
      setToasts((current) => [...current.slice(-3), { id, message, type }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), duration)
      );
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      toasts,
      push,
      dismiss,
      toast: {
        success: (message) => push(message, 'success'),
        error: (message) => push(message, 'error', 5200),
        info: (message) => push(message, 'info'),
      },
    }),
    [toasts, push, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-3 top-3 z-[130] flex w-[min(92vw,390px)] flex-col gap-2 sm:right-5 sm:top-5"
      >
        {toasts.map((toast) => {
          const tone = TONE[toast.type] || TONE.info;
          const Icon = tone.icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-lift animate-fade-up ${tone.wrap}`}
            >
              <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${tone.iconWrap}`}>
                <Icon className="h-4 w-4" />
              </span>
              <p className="flex-1 text-sm font-medium leading-relaxed text-ink-800">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-full p-1 text-ink-400 transition hover:bg-ink-900/5 hover:text-ink-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
