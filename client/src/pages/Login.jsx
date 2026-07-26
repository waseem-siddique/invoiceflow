import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, PieChart, Users, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Logo, { LogoMark } from '../components/Logo.jsx';
import Footer from '../components/Footer.jsx';
import OtpStep from '../components/OtpStep.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

const highlights = [
  { Icon: FileText, text: 'Professional invoices with tax & auto-numbering' },
  { Icon: PieChart, text: 'Revenue analytics that update as you get paid' },
  { Icon: Users, text: 'All your clients, organised in one place' },
  { Icon: Zap, text: 'Overdue tracking so nothing slips through' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [otpStep, setOtpStep] = useState(null); // { message } when awaiting the code

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await login(email, password);
      if (res.otpRequired) setOtpStep({ message: res.message, devCode: res.devCode });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  const input =
    'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500';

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
            The simplest way to bill clients and{' '}
            <span className="text-brand-400">get paid on time.</span>
          </h2>
          <ul className="mt-8 space-y-4">
            {highlights.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-slate-300">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand-300">
                  <Icon size={16} />
                </span>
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
              email={email}
              purpose="login"
              message={otpStep.message}
              devCode={otpStep.devCode}
              onVerified={() => navigate('/dashboard')}
              onBack={() => setOtpStep(null)}
            />
          ) : (
            <>
          <h1 className="text-2xl font-extrabold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to your workspace</p>

          <form onSubmit={submit} className="mt-8">
            {error && (
              <div className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>
            )}
            <label className="block text-sm font-semibold text-slate-700">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${input} mb-4`}
              placeholder="you@company.com"
            />
            <label className="block text-sm font-semibold text-slate-700">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${input} mb-6`}
              placeholder="Your password"
            />
            <button
              disabled={busy}
              className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            <p className="mt-5 text-center text-sm text-slate-500">
              New here?{' '}
              <Link to="/register" className="font-semibold text-brand-700 hover:underline">
                Create a free account
              </Link>
            </p>
          </form>
            </>
          )}

          {import.meta.env.DEV && (
            <div className="mt-8 rounded-xl border border-slate-200 bg-surface p-4 text-xs text-slate-500">
              <p className="mb-1.5 flex items-center gap-2 font-bold text-slate-600">
                <LogoMark size={16} /> Demo accounts (local dev only)
              </p>
              <p className="font-mono">demo@invoiceflow.dev · demo123</p>
              <p className="font-mono">free@invoiceflow.dev · free123</p>
              <p className="font-mono">admin@invoiceflow.dev · admin123</p>
            </div>
          )}
          <div className="lg:hidden">
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}
