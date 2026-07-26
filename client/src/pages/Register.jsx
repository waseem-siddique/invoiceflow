import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from '../components/Logo.jsx';
import Footer from '../components/Footer.jsx';
import OtpStep from '../components/OtpStep.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import PasswordStrength, { isPasswordValid } from '../components/PasswordStrength.jsx';

const perks = [
  'Free forever plan — no card required',
  'Create your first invoice in under a minute',
  'Upgrade to Pro anytime for unlimited billing',
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', company: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [otpStep, setOtpStep] = useState(null); // { message } when awaiting the code

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await register(form);
      if (res.otpRequired) setOtpStep({ message: res.message, devCode: res.devCode });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  const input =
    'mt-1 mb-4 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500';

  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-ink-900 p-10 lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-brand-400/10 blur-3xl" />
        <Link to="/" title="Back to home">
          <Logo dark size={40} />
        </Link>
        <div className="relative">
          <h2 className="max-w-sm text-3xl font-extrabold leading-snug text-white">
            Start billing like a <span className="text-brand-400">professional</span> today.
          </h2>
          <ul className="mt-8 space-y-4">
            {perks.map((text) => (
              <li key={text} className="flex items-center gap-3 text-sm text-slate-300">
                <BadgeCheck size={18} className="shrink-0 text-brand-400" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <Footer dark />
      </div>

      {/* Form panel */}
      <div className="relative flex flex-1 flex-col items-center justify-center bg-slate-50 px-4 py-10">
        <ThemeToggle className="absolute right-5 top-5" />
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Link to="/" title="Back to home">
              <Logo size={40} />
            </Link>
          </div>
          {otpStep ? (
            <OtpStep
              email={form.email}
              purpose="signup"
              message={otpStep.message}
              devCode={otpStep.devCode}
              onVerified={() => navigate('/dashboard')}
              onBack={() => setOtpStep(null)}
            />
          ) : (
            <>
          <h1 className="text-2xl font-extrabold text-slate-900">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500">Free forever. Upgrade when you grow.</p>

          <form onSubmit={submit} className="mt-8">
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>
            )}
            <label className="block text-sm font-semibold text-slate-700">Full name</label>
            <input required value={form.name} onChange={set('name')} className={input} placeholder="Jane Doe" />
            <label className="block text-sm font-semibold text-slate-700">Email</label>
            <input type="email" required value={form.email} onChange={set('email')} className={input} placeholder="you@company.com" />
            <label className="block text-sm font-semibold text-slate-700">Company (optional)</label>
            <input value={form.company} onChange={set('company')} className={input} placeholder="Acme Studio" />
            <label className="block text-sm font-semibold text-slate-700">Password</label>
            <input type="password" required minLength={8} value={form.password} onChange={set('password')} className={input} placeholder="Min 8 chars with number & symbol" />
            <PasswordStrength password={form.password} />
            <button
              disabled={busy || !isPasswordValid(form.password)}
              className="mt-2 w-full rounded-lg bg-brand-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {busy ? 'Creating account…' : 'Create account'}
            </button>
            <p className="mt-5 text-center text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand-700 hover:underline">
                Sign in
              </Link>
            </p>
          </form>
            </>
          )}
          <div className="lg:hidden">
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}
