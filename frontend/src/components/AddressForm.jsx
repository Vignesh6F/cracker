import { useState } from 'react';
import { Loader2 } from 'lucide-react';

const EMPTY = {
  label: 'Home',
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
};

export default function AddressForm({
  initial = null,
  onSubmit,
  onCancel,
  submitting = false,
  submitLabel = 'Save address',
}) {
  const [form, setForm] = useState({ ...EMPTY, ...(initial || {}) });

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = (event) => {
    event.preventDefault();
    onSubmit?.({
      ...form,
      phone: form.phone.replace(/\D/g, '').slice(0, 10),
      pincode: form.pincode.replace(/\D/g, '').slice(0, 6),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="address-label">
            Label
          </label>
          <input
            id="address-label"
            className="input"
            value={form.label}
            onChange={update('label')}
            placeholder="Home, Work…"
            maxLength={30}
          />
        </div>
        <div>
          <label className="label" htmlFor="address-name">
            Recipient name
          </label>
          <input
            id="address-name"
            className="input"
            value={form.fullName}
            onChange={update('fullName')}
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
          />
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="address-phone">
            Mobile number
          </label>
          <input
            id="address-phone"
            className="input"
            value={form.phone}
            onChange={update('phone')}
            required
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            placeholder="10-digit mobile number"
            autoComplete="tel-national"
          />
        </div>
        <div>
          <label className="label" htmlFor="address-pincode">
            PIN code
          </label>
          <input
            id="address-pincode"
            className="input"
            value={form.pincode}
            onChange={update('pincode')}
            required
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="6-digit PIN code"
            autoComplete="postal-code"
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="address-line1">
          Street address
        </label>
        <input
          id="address-line1"
          className="input"
          value={form.line1}
          onChange={update('line1')}
          required
          minLength={5}
          maxLength={160}
          placeholder="House / flat number, street"
          autoComplete="address-line1"
        />
      </div>

      <div>
        <label className="label" htmlFor="address-line2">
          Landmark or area <span className="font-normal normal-case tracking-normal">(optional)</span>
        </label>
        <input
          id="address-line2"
          className="input"
          value={form.line2}
          onChange={update('line2')}
          maxLength={160}
          placeholder="Landmark, locality"
          autoComplete="address-line2"
        />
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="address-city">
            City
          </label>
          <input
            id="address-city"
            className="input"
            value={form.city}
            onChange={update('city')}
            required
            minLength={2}
            maxLength={80}
            autoComplete="address-level2"
          />
        </div>
        <div>
          <label className="label" htmlFor="address-state">
            State
          </label>
          <input
            id="address-state"
            className="input"
            value={form.state}
            onChange={update('state')}
            required
            minLength={2}
            maxLength={80}
            autoComplete="address-level1"
          />
        </div>
      </div>

      <label className="flex items-center gap-2.5 rounded-xl border border-ink-900/10 bg-cream-50 px-3 py-2.5 text-xs text-ink-600">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={update('isDefault')}
          className="h-4 w-4 rounded border-ink-300 text-maroon-800 focus:ring-gold-500"
        />
        Use this as my default delivery address
      </label>

      <div className="flex flex-wrap gap-2 pt-1">
        <button type="submit" className="btn-dark btn-sm" disabled={submitting}>
          {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost btn-sm">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
