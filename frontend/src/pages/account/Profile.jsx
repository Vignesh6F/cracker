import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Loader2, Save, ShieldCheck, UserRound } from 'lucide-react';
import usePageMeta from '../../hooks/usePageMeta';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import authService from '../../services/authService';
import { apiMessage } from '../../services/api';
import { formatDate } from '../../utils/format';

export default function Profile() {
  const { user, setUser } = useAuth();
  const { push } = useToast();
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  usePageMeta({
    title: 'Profile — Agniya Crackers',
    description: 'Update your Agniya account name, mobile number and password.',
  });

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileError('');
    setSavingProfile(true);
    try {
      const data = await authService.updateProfile({
        name: profile.name.trim(),
        phone: profile.phone.replace(/\D/g, '').slice(0, 10),
      });
      setUser((current) => ({ ...current, ...data.user }));
      push(data.message || 'Profile updated.');
    } catch (apiError) {
      setProfileError(apiMessage(apiError, 'Could not update your profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordError('');
    if (passwords.newPassword !== passwords.confirm) {
      setPasswordError('The new passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      const data = await authService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      push(data.message || 'Password updated.');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (apiError) {
      setPasswordError(apiMessage(apiError, 'Could not update your password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <form onSubmit={saveProfile} className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-cream-100 text-gold-700">
            <UserRound className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-lg">Profile details</h2>
            <p className="text-[10px] text-ink-400">Used to prefill checkout and contact you about orders.</p>
          </div>
        </div>

        {profileError && (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {profileError}
          </p>
        )}

        <div className="mt-4 space-y-3.5">
          <div>
            <label className="label" htmlFor="profile-name">
              Full name
            </label>
            <input
              id="profile-name"
              className="input"
              value={profile.name}
              onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
            />
          </div>
          <div>
            <label className="label" htmlFor="profile-phone">
              Mobile number
            </label>
            <input
              id="profile-phone"
              className="input"
              value={profile.phone}
              onChange={(event) =>
                setProfile((current) => ({
                  ...current,
                  phone: event.target.value.replace(/\D/g, '').slice(0, 10),
                }))
              }
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              autoComplete="tel-national"
              placeholder="10-digit Indian mobile number"
            />
          </div>
          <div>
            <label className="label" htmlFor="profile-email">
              Email address
            </label>
            <input id="profile-email" className="input" value={user?.email || ''} disabled />
            <p className="mt-1.5 text-[10px] text-ink-400">
              Email changes are not available online. Contact the store if you need to update it.
            </p>
          </div>
        </div>

        <button type="submit" className="btn-dark btn-sm mt-4" disabled={savingProfile}>
          {savingProfile ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save changes
        </button>

        <p className="mt-4 border-t border-ink-900/10 pt-3 text-[10px] text-ink-400">
          Account created {formatDate(user?.createdAt)} ·{' '}
          <Link to="/safety#privacy" className="font-bold text-maroon-800 underline underline-offset-2">
            Privacy notice
          </Link>
        </p>
      </form>

      <form onSubmit={savePassword} className="rounded-2xl border border-ink-900/[0.07] bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-cream-100 text-gold-700">
            <KeyRound className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-lg">Password</h2>
            <p className="text-[10px] text-ink-400">Choose a strong password you do not reuse elsewhere.</p>
          </div>
        </div>

        {passwordError && (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {passwordError}
          </p>
        )}

        <div className="mt-4 space-y-3.5">
          <div>
            <label className="label" htmlFor="current-password">
              Current password
            </label>
            <input
              id="current-password"
              type="password"
              className="input"
              value={passwords.currentPassword}
              onChange={(event) =>
                setPasswords((current) => ({ ...current, currentPassword: event.target.value }))
              }
              required
              autoComplete="current-password"
            />
          </div>
          <div>
            <label className="label" htmlFor="new-password">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              className="input"
              value={passwords.newPassword}
              onChange={(event) =>
                setPasswords((current) => ({ ...current, newPassword: event.target.value }))
              }
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
            />
            <p className="mt-1.5 text-[10px] text-ink-400">
              At least 8 characters, including a letter and a number.
            </p>
          </div>
          <div>
            <label className="label" htmlFor="confirm-password">
              Confirm new password
            </label>
            <input
              id="confirm-password"
              type="password"
              className="input"
              value={passwords.confirm}
              onChange={(event) =>
                setPasswords((current) => ({ ...current, confirm: event.target.value }))
              }
              required
              autoComplete="new-password"
            />
          </div>
        </div>

        <button type="submit" className="btn-dark btn-sm mt-4" disabled={savingPassword}>
          {savingPassword ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
          Update password
        </button>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream-100 p-3 text-[10px] leading-relaxed text-ink-500">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
          Passwords are stored as salted hashes. Signing in elsewhere will not be affected until your
          token expires.
        </div>
      </form>
    </div>
  );
}
