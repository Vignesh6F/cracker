import { useState } from 'react';
import { Home, MapPin, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import Modal from '../../components/Modal';
import AddressForm from '../../components/AddressForm';
import EmptyState from '../../components/EmptyState';
import usePageMeta from '../../hooks/usePageMeta';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import authService from '../../services/authService';
import { apiMessage } from '../../services/api';
import { cx } from '../../utils/format';

export default function Addresses() {
  const { user, setUser } = useAuth();
  const { push } = useToast();
  const addresses = user?.addresses || [];

  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Saved addresses — Agniya Crackers',
    description: 'Add, edit and set a default delivery address for your Agniya account.',
  });

  const applyAddresses = (next) => {
    setUser((current) => ({ ...current, addresses: next || [] }));
  };

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      const data = await authService.addAddress(payload);
      applyAddresses(data.addresses);
      push(data.message || 'Address saved.');
      setCreating(false);
    } catch (apiError) {
      setError(apiMessage(apiError, 'Could not save the address.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      const data = await authService.updateAddress(editing.id, payload);
      applyAddresses(data.addresses);
      push(data.message || 'Address updated.');
      setEditing(null);
    } catch (apiError) {
      setError(apiMessage(apiError, 'Could not update the address.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDefault = async (address) => {
    try {
      const data = await authService.setDefaultAddress(address.id);
      applyAddresses(data.addresses);
      push('Default address updated.');
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not update the default address.'), 'error');
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      const data = await authService.deleteAddress(deleting.id);
      applyAddresses(data.addresses);
      push(data.message || 'Address removed.');
      setDeleting(null);
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not remove the address.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl">Saved addresses</h2>
          <p className="mt-1 text-xs text-ink-500">
            Up to 8 addresses. The default is preselected at checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError('');
            setCreating(true);
          }}
          className="btn-dark btn-sm"
          disabled={addresses.length >= 8}
        >
          <Plus className="h-3.5 w-3.5" /> Add address
        </button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          className="mt-5"
          title="No saved addresses yet"
          description="Save an address now to make checkout quicker. You can still enter a new address at checkout."
          action={
            <button type="button" onClick={() => setCreating(true)} className="btn-dark btn-sm">
              <Plus className="h-3.5 w-3.5" /> Add your first address
            </button>
          }
        />
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {addresses.map((address) => (
            <article
              key={address.id}
              className={cx(
                'relative flex flex-col rounded-2xl border bg-white p-5 shadow-card',
                address.isDefault ? 'border-gold-500/70' : 'border-ink-900/[0.07]'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-cream-100 text-gold-700">
                    {address.label?.toLowerCase() === 'home' ? (
                      <Home className="h-4 w-4" />
                    ) : (
                      <MapPin className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink-900">{address.label || 'Address'}</p>
                    {address.isDefault && (
                      <span className="mt-0.5 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide text-gold-700">
                        <Star className="h-2.5 w-2.5 fill-gold-500 text-gold-500" /> Default
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setEditing(address);
                    }}
                    className="rounded-full p-2 text-ink-400 transition hover:bg-cream-100 hover:text-ink-800"
                    aria-label={`Edit ${address.label} address`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(address)}
                    className="rounded-full p-2 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${address.label} address`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex-1 text-[11px] leading-relaxed text-ink-600">
                <p className="font-bold text-ink-800">{address.fullName}</p>
                <p className="mt-1">
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ''}
                  <br />
                  {address.city}, {address.state} — {address.pincode}
                  <br />
                  {address.phone}
                </p>
              </div>

              {!address.isDefault && (
                <button
                  type="button"
                  onClick={() => handleDefault(address)}
                  className="mt-4 self-start text-[10px] font-bold uppercase tracking-wide text-maroon-800 hover:text-gold-700"
                >
                  Set as default
                </button>
              )}
            </article>
          ))}
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-ink-900/[0.07] bg-cream-100/60 p-4 text-[10px] leading-relaxed text-ink-500">
        Delivery is accepted only for verified serviceable PIN codes. A saved address does not
        guarantee serviceability — eligibility is confirmed at checkout.
      </div>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Add a delivery address"
        description="We only use this to fulfil your orders."
      >
        {error && (
          <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}
        <AddressForm
          onSubmit={handleCreate}
          onCancel={() => setCreating(false)}
          submitting={submitting}
          submitLabel="Save address"
        />
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit address"
        description="Update the details below and save."
      >
        {error && (
          <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}
        {editing && (
          <AddressForm
            initial={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
            submitting={submitting}
            submitLabel="Save changes"
          />
        )}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Remove this address?"
        description="This cannot be undone, but you can add it again later."
        size="sm"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setDeleting(null)} className="btn-ghost btn-sm">
              Keep address
            </button>
            <button type="button" onClick={handleDelete} disabled={submitting} className="btn-dark btn-sm">
              Remove address
            </button>
          </div>
        }
      >
        {deleting && (
          <p className="text-xs leading-relaxed text-ink-600">
            <strong className="text-ink-900">{deleting.label}</strong> — {deleting.line1},{' '}
            {deleting.city} {deleting.pincode}
          </p>
        )}
      </Modal>
    </div>
  );
}
