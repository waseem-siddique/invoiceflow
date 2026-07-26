import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

// Shared step-2 panel for signup & login: enter the 6-digit emailed code
export default function OtpStep({ email, purpose, message, devCode, onVerified, onBack }) {
  const { verifyOtp, resendOtp } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [shownDevCode, setShownDevCode] = useState(devCode || '');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!cooldown) return;
    const t = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await verifyOtp(email, code, purpose);
      onVerified(user);
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError('');
    setInfo('');
    try {
      const res = await resendOtp(email, purpose);
      setInfo(res.data.message || 'A new code was sent.');
      if (res.data.devCode) setShownDevCode(res.data.devCode);
      setCooldown(30);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resend the code');
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <MailCheck size={22} />
        </span>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Check your email</h1>
          <p className="text-sm text-slate-500">{message || `We sent a 6-digit code to ${email}`}</p>
        </div>
      </div>

      <form onSubmit={submit}>
        {error && <div className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>}
        {info && <div className="mb-4 rounded-lg bg-brand-50 px-4 py-2.5 text-sm text-brand-700">{info}</div>}
        <label className="block text-sm font-semibold text-slate-700">Verification code</label>
        <input
          ref={inputRef}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="••••••"
          className="mt-1 mb-5 w-full rounded-lg border border-slate-300 px-3 py-3 text-center text-2xl font-bold tracking-[0.5em] focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
        <button
          disabled={busy || code.length !== 6}
          className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
        >
          {busy ? 'Verifying…' : 'Verify & continue'}
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between text-sm">
        <button onClick={onBack} className="flex items-center gap-1.5 font-medium text-slate-500 hover:text-slate-700">
          <ArrowLeft size={14} /> Back
        </button>
        <button
          onClick={resend}
          disabled={cooldown > 0}
          className="font-semibold text-brand-700 hover:underline disabled:text-slate-400 disabled:no-underline"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
        </button>
      </div>

      {shownDevCode ? (
        <p className="mt-6 rounded-lg border border-dashed border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-700">
          <span className="font-bold">Dev mode</span> — email isn't configured, so here's your code:{' '}
          <span className="font-mono text-sm font-bold tracking-widest">{shownDevCode}</span>
        </p>
      ) : (
        <p className="mt-6 rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-400">
          Didn't get it? Check your spam folder, or use the resend button above.
        </p>
      )}
    </div>
  );
}
