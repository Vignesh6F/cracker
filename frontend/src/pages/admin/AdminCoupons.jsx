import { useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, TicketPercent, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { RowSkeleton } from '../../components/Loaders';
import usePageMeta from '../../hooks/usePageMeta';
import adminService from '../../services/adminService';
import { apiMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { cx, formatDate, formatINR } from '../../utils/format';

const EMPTY = {
  code: '',
  description: '',
  type: 'percent',
  value: '',
  minOrder: '0',
  maxDiscount: '0',
  usageLimit: '0',
  active: true,
  expiresAt: '',
};

function couponState(coupon) {
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return 'expired';
  if (!coupon.active) return 'inactive';
  return 'active';
}

export default function AdminCoupons() {
  const { push } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [toggling, setToggling] = useState(null);

  usePageMeta({
    title: 'Coupons — Agniya admin',
    description: 'Create and manage discount codes for the storefront.',
  });

  const load = () => {
    setLoading(true);
    setError('');
    adminService
      .coupons()
      .then((data) => setCoupons(data.coupons || []))
      .catch((apiError) => setError(apiMessage(apiError, 'Could not load coupons.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (coupon) => {
    setEditing(coupon);
    setForm({
      code: coupon.code || '',
      description: coupon.description || '',
      type: coupon.type || 'percent',
      value: String(coupon.value ?? ''),
      minOrder: String(coupon.minOrder ?? 0),
      maxDiscount: String(coupon.maxDiscount ?? 0),
      usageLimit: String(coupon.usageLimit ?? 0),
      active: coupon.active !== false,
      expiresAt: coupon.expiresAt ? String(coupon.expiresAt).slice(0, 10) : '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const buildPayload = (values) => ({
    code: values.code.trim().toUpperCase(),
    description: values.description.trim(),
    type: values.type,
    value: Number(values.value),
    minOrder: Number(values.minOrder) || 0,
    maxDiscount: Number(values.maxDiscount) || 0,
    usageLimit: Number(values.usageLimit) || 0,
    active: values.active,
    ...(values.expiresAt ? { expiresAt: new Date(`${values.expiresAt}T23:59:59`).toISOString() } : {}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await adminService.updateCoupon(editing._id, buildPayload(form));
        push('Coupon updated.');
      } else {
        await adminService.createCoupon(buildPayload(form));
        push('Coupon created.');
      }
      setFormOpen(false);
      load();
    } catch (apiError) {
      setFormError(apiMessage(apiError, 'Could not save the coupon.'));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (coupon) => {
    setToggling(coupon._id);
    try {
      const payload = buildPayload({
        code: coupon.code,
        description: coupon.description || '',
        type: coupon.type,
        value: coupon.value,
        minOrder: coupon.minOrder,
        maxDiscount: coupon.maxDiscount,
        usageLimit: coupon.usageLimit,
        active: !coupon.active,
        expiresAt: coupon.expiresAt ? String(coupon.expiresAt).slice(0, 10) : '',
      });
      await adminService.updateCoupon(coupon._id, payload);
      push(coupon.active ? 'Coupon paused.' : 'Coupon activated.');
      load();
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not update the coupon.'), 'error');
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async () => {
    setRemoving(true);
    try {
      const data = await adminService.deleteCoupon(deleting._id);
      push(data.message || 'Coupon deleted.');
      setDeleting(null);
      load();
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not delete the coupon.'), 'error');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Promotions"
        title="Coupons"
        description="Discount codes are validated server-side. Percent coupons are capped at 90% for safety."
        action={{ onClick: openCreate, label: 'New coupon', icon: <Plus className="h-3.5 w-3.5" /> }}
      />

      {error && (
        <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <RowSkeleton count={4} />
      ) : coupons.length === 0 ? (
        <EmptyState
          icon={TicketPercent}
          title="No coupons yet"
          description="Create a seasonal coupon to show it on the homepage offers section and apply it in the cart."
          action={
            <button type="button" onClick={openCreate} className="btn-dark btn-sm">
              <Plus className="h-3.5 w-3.5" /> Create coupon
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {coupons.map((coupon) => {
            const state = couponState(coupon);
            return (
              <article
                key={coupon._id}
                className={cx(
                  'flex flex-col rounded-2xl border bg-white p-4 shadow-card',
                  state === 'active' ? 'border-ink-900/[0.07]' : 'border-ink-900/10 opacity-80'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-extrabold tracking-wide text-ink-900">
                      {coupon.code}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[10px] text-ink-400">
                      {coupon.description || 'No description'}
                    </p>
                  </div>
                  <span
                    className={cx(
                      'shrink-0 rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide',
                      state === 'active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : state === 'expired'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-cream-100 text-ink-500'
                    )}
                  >
                    {state}
                  </span>
                </div>

                <div className="mt-3 rounded-xl bg-cream-50 p-3 text-[10px] text-ink-500">
                  <p className="font-display text-lg font-semibold text-ink-900">
                    {coupon.type === 'percent' ? `${coupon.value}% off` : `${formatINR(coupon.value)} off`}
                  </p>
                  <p className="mt-1">
                    Min order {formatINR(coupon.minOrder)}
                    {coupon.maxDiscount > 0 ? ` · capped at ${formatINR(coupon.maxDiscount)}` : ''}
                  </p>
                  <p>
                    {coupon.usageLimit > 0
                      ? `${coupon.usedCount}/${coupon.usageLimit} uses`
                      : `${coupon.usedCount} uses · unlimited`}
                    {coupon.expiresAt ? ` · expires ${formatDate(coupon.expiresAt)}` : ''}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <button type="button" onClick={() => openEdit(coupon)} className="btn-outline btn-sm flex-1">
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(coupon)}
                    disabled={toggling === coupon._id}
                    className="btn-ghost btn-sm"
                    aria-label={coupon.active ? 'Pause coupon' : 'Activate coupon'}
                  >
                    {toggling === coupon._id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : coupon.active ? (
                      <ToggleRight className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="h-4 w-4 text-ink-400" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(coupon)}
                    className="btn-ghost btn-sm text-maroon-700"
                    aria-label="Delete coupon"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-4 rounded-2xl border border-gold-300/60 bg-gold-50 p-4 text-[10px] leading-relaxed text-gold-900">
        <p className="font-bold uppercase tracking-wide">Coupon hygiene</p>
        <p className="mt-1 text-gold-800/90">
          Coupons shown on the homepage are fetched live from active, unexpired codes. Usage counts are
          incremented only when an order is created. Avoid stacking multiple offers in copy.
        </p>
      </div>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit coupon' : 'New coupon'}
        description="Discounts apply to the item subtotal, before delivery."
      >
        <form onSubmit={submit} className="space-y-3.5">
          {formError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {formError}
            </p>
          )}

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="coupon-code">
                Code
              </label>
              <input
                id="coupon-code"
                className="input font-mono uppercase tracking-wider"
                value={form.code}
                onChange={(event) =>
                  setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))
                }
                required
                minLength={3}
                maxLength={24}
                placeholder="FESTIVE10"
              />
            </div>
            <div>
              <label className="label" htmlFor="coupon-type">
                Type
              </label>
              <select
                id="coupon-type"
                className="input"
                value={form.type}
                onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
              >
                <option value="percent">Percentage</option>
                <option value="flat">Flat amount</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="coupon-description">
              Description
            </label>
            <input
              id="coupon-description"
              className="input"
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              maxLength={200}
              placeholder="10% off the festive collection"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="coupon-value">
                {form.type === 'percent' ? 'Percentage (%)' : 'Amount (₹)'}
              </label>
              <input
                id="coupon-value"
                type="number"
                min="1"
                step="1"
                max={form.type === 'percent' ? 90 : undefined}
                className="input"
                value={form.value}
                onChange={(event) => setForm((current) => ({ ...current, value: event.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="coupon-min-order">
                Minimum order (₹)
              </label>
              <input
                id="coupon-min-order"
                type="number"
                min="0"
                step="1"
                className="input"
                value={form.minOrder}
                onChange={(event) => setForm((current) => ({ ...current, minOrder: event.target.value }))}
              />
            </div>
            <div>
              <label className="label" htmlFor="coupon-max-discount">
                Max discount (₹)
              </label>
              <input
                id="coupon-max-discount"
                type="number"
                min="0"
                step="1"
                className="input"
                value={form.maxDiscount}
                onChange={(event) =>
                  setForm((current) => ({ ...current, maxDiscount: event.target.value }))
                }
              />
              <p className="mt-1 text-[9px] text-ink-400">0 means no cap.</p>
            </div>
            <div>
              <label className="label" htmlFor="coupon-usage-limit">
                Usage limit
              </label>
              <input
                id="coupon-usage-limit"
                type="number"
                min="0"
                step="1"
                className="input"
                value={form.usageLimit}
                onChange={(event) =>
                  setForm((current) => ({ ...current, usageLimit: event.target.value }))
                }
              />
              <p className="mt-1 text-[9px] text-ink-400">0 means unlimited orders.</p>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="coupon-expiry">
              Expires on <span className="font-normal normal-case tracking-normal">(optional)</span>
            </label>
            <input
              id="coupon-expiry"
              type="date"
              className="input"
              value={form.expiresAt}
              onChange={(event) => setForm((current) => ({ ...current, expiresAt: event.target.value }))}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-ink-900/10 p-3">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => setForm((current) => ({ ...current, active: event.target.checked }))}
              className="mt-0.5 h-4 w-4 rounded border-ink-300 text-maroon-800 focus:ring-gold-500"
            />
            <span>
              <span className="block text-[11px] font-bold text-ink-900">Active</span>
              <span className="block text-[9.5px] text-ink-400">
                Inactive coupons are rejected at cart and hidden from offers.
              </span>
            </span>
          </label>

          <div className="flex flex-wrap gap-2 pt-1">
            <button type="submit" className="btn-dark btn-sm" disabled={saving}>
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editing ? 'Save changes' : 'Create coupon'}
            </button>
            <button type="button" onClick={() => setFormOpen(false)} className="btn-ghost btn-sm">
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this coupon?"
        description="Customers who already used it keep their discount on historical orders."
        size="sm"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setDeleting(null)} className="btn-ghost btn-sm">
              Keep coupon
            </button>
            <button type="button" onClick={handleDelete} disabled={removing} className="btn-dark btn-sm">
              Delete coupon
            </button>
          </div>
        }
      >
        {deleting && (
          <p className="text-xs leading-relaxed text-ink-600">
            <strong className="font-mono text-ink-900">{deleting.code}</strong> will no longer be
            available at checkout.
          </p>
        )}
      </Modal>
    </div>
  );
}
