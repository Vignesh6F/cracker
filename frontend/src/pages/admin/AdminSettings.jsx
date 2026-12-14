import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BadgeIndianRupee,
  Check,
  CheckCircle2,
  Loader2,
  Lock,
  MapPin,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Store,
  Truck,
  XCircle,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Modal from '../../components/Modal';
import { PageLoader } from '../../components/Loaders';
import usePageMeta from '../../hooks/usePageMeta';
import adminService from '../../services/adminService';
import { apiMessage } from '../../services/api';
import { useSystem } from '../../context/SystemContext';
import { useToast } from '../../context/ToastContext';
import { formatDateTime, formatINR } from '../../utils/format';

export default function AdminSettings() {
  const { refresh } = useSystem();
  const { push } = useToast();
  const [settings, setSettings] = useState(null);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  usePageMeta({
    title: 'Settings — Agniya admin',
    description: 'Manage the online ordering gate and review storefront operating limits.',
  });

  const load = async () => {
    try {
      const data = await adminService.settings();
      setSettings(data.settings);
      setConfig(data.config);
      setError('');
    } catch (apiError) {
      setError(apiMessage(apiError, 'Could not load settings.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setPurchasing = async (enabled) => {
    setUpdating(true);
    setError('');
    try {
      const data = await adminService.updateSettings({ purchasingEnabled: enabled });
      setSettings(data.settings);
      setConfig(data.config);
      setConfirmOpen(false);
      setConfirmed(false);
      await refresh();
      push(data.message || (enabled ? 'Ordering enabled.' : 'Ordering paused.'));
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not update ordering status.'), 'error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <PageLoader label="Loading store settings…" />;

  if (!settings || !config) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        {error || 'Settings unavailable.'}
      </div>
    );
  }

  const legalVerified = Boolean(config.legalEligibilityVerified);
  const purchasing = Boolean(settings.purchasingEnabled);
  const open = Boolean(config.purchasingEnabled);

  const checks = [
    {
      done: legalVerified,
      title: 'Applicable licensing, storage, transport and local permissions verified',
      note: 'This is controlled by LEGAL_ELIGIBILITY_VERIFIED in the backend environment. Only set it to true after legal review is complete.',
    },
    {
      done: purchasing,
      title: 'Store ordering switch enabled',
      note: 'This switch. It cannot be enabled while the environment verification flag is false.',
    },
    {
      done: (config.serviceablePincodes || []).length > 0,
      title: 'Serviceable PIN codes configured',
      note: 'Controlled by SERVICEABLE_PINCODES. An empty list blocks all deliveries by design.',
    },
    {
      done: open,
      title: 'Checkout & payments live',
      note: 'Requires both the environment flag and this switch. Customers still order only for listed PIN codes.',
    },
  ];

  return (
    <div>
      <AdminPageHeader
        eyebrow="Operations"
        title="Store settings"
        description="Ordering is protected by a two-key gate: the server environment verification flag and this store switch. Both must be true before checkout or payments can run."
      />

      {error && (
        <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <div
            className={`overflow-hidden rounded-2xl border p-5 shadow-card ${
              open ? 'border-emerald-200 bg-emerald-50' : 'border-gold-300/70 bg-gold-50'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${
                    open ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-gold-700'
                  }`}
                >
                  {open ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                </span>
                <div>
                  <p className={`text-[10px] font-bold uppercase tracking-[0.16em] ${open ? 'text-emerald-700' : 'text-gold-800'}`}>
                    Online ordering
                  </p>
                  <h2 className={`mt-1 text-2xl ${open ? 'text-emerald-900' : 'text-gold-950'}`}>
                    {open ? 'Open for verified PIN codes' : 'Paused'}
                  </h2>
                  <p className={`mt-1 max-w-lg text-[11px] leading-relaxed ${open ? 'text-emerald-800/80' : 'text-gold-800/90'}`}>
                    {open
                      ? 'Checkout and payments are available, still limited to the serviceable PIN codes listed on the right and subject to eligibility review.'
                      : config.orderingMessage}
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-wide ${
                  open ? 'bg-emerald-600 text-white' : 'bg-ink-900 text-cream-50'
                }`}
              >
                {open ? 'Live' : 'Blocked'}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {purchasing ? (
                <button
                  type="button"
                  onClick={() => setPurchasing(false)}
                  disabled={updating}
                  className="btn-dark btn-sm"
                >
                  {updating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Lock className="h-3.5 w-3.5" />}
                  Pause online ordering
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  disabled={updating || !legalVerified}
                  className="btn-gold btn-sm"
                  title={
                    legalVerified
                      ? 'Open the confirmation to enable ordering'
                      : 'Set LEGAL_ELIGIBILITY_VERIFIED=true in the backend environment first'
                  }
                >
                  <Store className="h-3.5 w-3.5" />
                  Enable online ordering
                </button>
              )}
              <button type="button" onClick={load} className="btn-outline btn-sm" disabled={updating}>
                <RefreshCw className="h-3.5 w-3.5" /> Reload
              </button>
            </div>

            {!legalVerified && (
              <p className="mt-3 flex items-start gap-1.5 rounded-xl border border-gold-400/40 bg-white/60 p-3 text-[10px] leading-relaxed text-gold-900">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                The environment flag is false. The enable button is locked. Update
                <code className="mx-1 rounded bg-white px-1 py-0.5 font-mono">LEGAL_ELIGIBILITY_VERIFIED</code>
                in <code className="mx-1 rounded bg-white px-1 py-0.5 font-mono">backend/.env</code>, restart the
                API, and only then return here. Do not change it to satisfy a test.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <h2 className="text-lg">Verification checklist</h2>
            <p className="mt-1 text-[10px] text-ink-400">
              This reflects the current public configuration, not a legal opinion.
            </p>
            <ul className="mt-4 space-y-3">
              {checks.map((check) => (
                <li key={check.title} className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                      check.done ? 'bg-emerald-100 text-emerald-700' : 'bg-gold-100 text-gold-800'
                    }`}
                  >
                    {check.done ? <Check className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                  </span>
                  <div>
                    <p className="text-[11px] font-bold text-ink-800">{check.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-ink-400">{check.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <h2 className="text-lg">Environment configuration</h2>
            <p className="mt-1 text-[10px] text-ink-400">
              Read-only values controlled by the backend environment. Restart the API after changes.
            </p>
            <dl className="mt-3 divide-y divide-ink-900/[0.06] text-xs">
              {[
                {
                  label: 'Legal eligibility flag',
                  value: legalVerified ? 'true' : 'false',
                  good: legalVerified,
                  icon: ShieldAlert,
                },
                {
                  label: 'Admin ordering switch',
                  value: purchasing ? 'enabled' : 'disabled',
                  good: purchasing,
                  icon: Store,
                },
                {
                  label: 'Cash on delivery',
                  value: config.codAllowed ? 'available' : 'not available',
                  good: config.codAllowed,
                  icon: BadgeIndianRupee,
                },
                {
                  label: 'Payment provider',
                  value: config.paymentProvider,
                  good: config.paymentProvider === 'razorpay',
                  icon: Lock,
                },
                {
                  label: 'Serviceable PIN codes',
                  value: (config.serviceablePincodes || []).length
                    ? config.serviceablePincodes.join(', ')
                    : 'none (all deliveries blocked)',
                  good: (config.serviceablePincodes || []).length > 0,
                  icon: MapPin,
                },
                {
                  label: 'Delivery fee',
                  value: formatINR(config.deliveryFee),
                  good: true,
                  icon: Truck,
                },
                {
                  label: 'Free delivery threshold',
                  value: formatINR(config.freeDeliveryThreshold),
                  good: true,
                  icon: Truck,
                },
                {
                  label: 'Maximum online order',
                  value: formatINR(config.maxOrderValue),
                  good: true,
                  icon: BadgeIndianRupee,
                },
                {
                  label: 'Last updated',
                  value: settings.updatedAt ? formatDateTime(settings.updatedAt) : '—',
                  good: true,
                  icon: RefreshCw,
                },
              ].map(({ label, value, good, icon: Icon }) => (
                <div key={label} className="flex items-start justify-between gap-3 py-2.5">
                  <dt className="flex items-center gap-1.5 text-[10.5px] text-ink-500">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-ink-300" /> {label}
                  </dt>
                  <dd
                    className={`max-w-[60%] text-right text-[10.5px] font-bold ${
                      good ? 'text-ink-800' : 'text-maroon-700'
                    }`}
                  >
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:p-5">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-700">
              <AlertTriangle className="h-3.5 w-3.5" /> Before enabling
            </p>
            <ul className="mt-2.5 space-y-2 text-[10px] leading-relaxed text-rose-800/90">
              <li>• Applicable explosives and fireworks licensing is held and current.</li>
              <li>• Storage arrangements meet local requirements.</li>
              <li>• Transport and carrier permissions are verified.</li>
              <li>• Local municipal, police and fire restrictions are understood.</li>
              <li>• Serviceable PIN codes are accurate and reviewed regularly.</li>
              <li>• Safety instructions and the legal disclaimer are customer-visible.</li>
              <li>• Payment gateway, refunds and COD policy are operationally ready.</li>
            </ul>
            <p className="mt-2.5 border-t border-rose-200 pt-2.5 text-[9.5px] leading-relaxed text-rose-700/80">
              Enabling ordering does not create a certification and must not be used to imply one. This
              checklist is a product safeguard, not legal advice.
            </p>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-400">Operational tips</p>
            <ul className="mt-2.5 space-y-2 text-[10px] leading-relaxed text-ink-500">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                Keep the ordering switch paused whenever licensing or transport permissions are in doubt.
              </li>
              <li className="flex items-start gap-1.5">
                <XCircle className="mt-0.5 h-3 w-3 shrink-0 text-rose-500" />
                Do not advertise nationwide delivery. Only listed PIN codes can check out.
              </li>
              <li className="flex items-start gap-1.5">
                <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-gold-600" />
                COD is enabled only via the ALLOW_COD environment setting, not from this screen.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-ink-950 p-4 text-[10px] leading-relaxed text-cream-200/60">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-gold-300">Environment keys</p>
            <p className="mt-1.5 font-mono text-[9.5px] leading-relaxed text-cream-200/75">
              LEGAL_ELIGIBILITY_VERIFIED
              <br />
              SERVICEABLE_PINCODES
              <br />
              ALLOW_COD
              <br />
              DELIVERY_FEE
              <br />
              FREE_DELIVERY_THRESHOLD
              <br />
              MAX_ORDER_VALUE
              <br />
              RAZORPAY_KEY_ID / SECRET
            </p>
          </div>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => {
          setConfirmOpen(false);
          setConfirmed(false);
        }}
        title="Enable online ordering?"
        description="Only continue if every verification item has genuinely been completed."
        size="sm"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setConfirmOpen(false);
                setConfirmed(false);
              }}
              className="btn-ghost btn-sm"
            >
              Keep paused
            </button>
            <button
              type="button"
              onClick={() => setPurchasing(true)}
              disabled={updating || !confirmed}
              className="btn-gold btn-sm"
            >
              {updating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Enable ordering
            </button>
          </div>
        }
      >
        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-ink-900/10 bg-cream-50 p-3 text-[10.5px] leading-relaxed text-ink-600">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-ink-300 text-maroon-800 focus:ring-gold-500"
          />
          I confirm that the business’s applicable licensing, storage, transport and local permissions
          have been verified, that serviceable PIN codes are accurate, and that I am authorised to enable
          online ordering. I understand enabling this does not imply any government certification.
        </label>
      </Modal>
    </div>
  );
}
