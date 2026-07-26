import { useState } from 'react';
import { KeyRound, UserRound } from 'lucide-react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import PasswordStrength, { isPasswordValid } from '../components/PasswordStrength.jsx';

const input =
  'mt-1 mb-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500';

function ProfileSection() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [company, setCompany] = useState(user?.company || '');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const res = await api.put('/auth/me', { name, company });
      setUser(res.data.user);
      setMessage('Profile updated.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="rounded-xl border border-slate-200 bg-surface p-6 shadow-sm">
      <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
        <UserRound size={17} className="text-brand-600" /> Profile
      </h2>
      {message && <div className="mb-4 rounded-lg bg-brand-50 px-4 py-2.5 text-sm text-brand-700">{message}</div>}
      <label className="text-sm font-medium text-slate-700">Full name</label>
      <input value={name} onChange={(e) => setName(e.target.value)} className={input} />
      <label className="text-sm font-medium text-slate-700">Company / business name</label>
      <input value={company} onChange={(e) => setCompany(e.target.value)} className={input} placeholder="Shown on invoices" />
      <label className="text-sm font-medium text-slate-700">Email</label>
      <input value={user?.email || ''} disabled className={`${input} bg-slate-50 text-slate-400`} />
      <button
        disabled={busy}
        className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
      >
        {busy ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}

function PasswordSection() {
  const { user } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [message, setMessage] = useState(null); // { ok, text }
  const [busy, setBusy] = useState(false);
  const [otpStep, setOtpStep] = useState(null); // { message, devCode }
  const [code, setCode] = useState('');

  const reset = () => {
    setOtpStep(null);
    setCode('');
    setCurrent('');
    setNext('');
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await api.post('/auth/change-password', { currentPassword: current, newPassword: next });
      if (res.data.otpRequired) setOtpStep({ message: res.data.message, devCode: res.data.devCode });
    } catch (err) {
      setMessage({ ok: false, text: err.response?.data?.message || 'Failed to change password' });
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const res = await api.post('/auth/verify-otp', { email: user.email, code, purpose: 'password' });
      setMessage({ ok: true, text: res.data.message });
      reset();
    } catch (err) {
      setMessage({ ok: false, text: err.response?.data?.message || 'Verification failed' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={otpStep ? verify : save} className="rounded-xl border border-slate-200 bg-surface p-6 shadow-sm">
      <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
        <KeyRound size={17} className="text-brand-600" /> Change password
      </h2>
      {message && (
        <div
          className={`mb-4 rounded-lg px-4 py-2.5 text-sm ${
            message.ok ? 'bg-brand-50 text-brand-700' : 'bg-red-50 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}
      {otpStep ? (
        <>
          <p className="mb-3 text-sm text-slate-500">{otpStep.message}</p>
          <label className="text-sm font-medium text-slate-700">Verification code</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="••••••"
            className={`${input} text-center text-xl font-bold tracking-[0.4em]`}
          />
          {otpStep.devCode && (
            <p className="mb-4 rounded-lg border border-dashed border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-700">
              <span className="font-bold">Dev mode</span> — your code:{' '}
              <span className="font-mono text-sm font-bold tracking-widest">{otpStep.devCode}</span>
            </p>
          )}
          <div className="flex items-center gap-3">
            <button
              disabled={busy || code.length !== 6}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {busy ? 'Verifying…' : 'Confirm change'}
            </button>
            <button type="button" onClick={reset} className="text-sm font-medium text-slate-500 hover:text-slate-700">
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <label className="text-sm font-medium text-slate-700">Current password</label>
          <input type="password" required value={current} onChange={(e) => setCurrent(e.target.value)} className={input} />
          <label className="text-sm font-medium text-slate-700">New password</label>
          <input type="password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} className={input} placeholder="Min 8 chars with number & symbol" />
          <PasswordStrength password={next} />
          <button
            disabled={busy || !current || !isPasswordValid(next)}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {busy ? 'Sending code…' : 'Update password'}
          </button>
        </>
      )}
    </form>
  );
}

export default function Settings() {
  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Your profile details appear on printed invoices.</p>
      </div>
      <ProfileSection />
      <PasswordSection />
    </div>
  );
}
