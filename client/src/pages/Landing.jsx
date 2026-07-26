import { Link } from 'react-router-dom';
import {
  FileText,
  PieChart,
  Users,
  Bell,
  ShieldCheck,
  Printer,
  Check,
  ArrowRight,
  Wallet,
  Clock,
  AlertCircle,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import Footer from '../components/Footer.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const features = [
  {
    Icon: FileText,
    title: 'Professional invoices',
    text: 'Line items, taxes and auto-numbering (INV-2026-0001) — with a clean printable layout your clients will take seriously.',
  },
  {
    Icon: PieChart,
    title: 'Revenue analytics',
    text: 'A live dashboard with monthly revenue trends, outstanding balances and status breakdowns. Know exactly where you stand.',
  },
  {
    Icon: Users,
    title: 'Client management',
    text: 'Every client, contact and billing history in one searchable place — no more digging through spreadsheets.',
  },
  {
    Icon: Bell,
    title: 'Overdue tracking',
    text: 'Sent invoices past their due date are flagged automatically, so late payments never slip through the cracks.',
  },
  {
    Icon: ShieldCheck,
    title: 'Secure by design',
    text: 'Email OTP verification on every sign-in, hashed credentials, and role-based access control.',
  },
  {
    Icon: Printer,
    title: 'Print & PDF ready',
    text: 'One click turns any invoice into a polished document ready to print or save as a PDF.',
  },
];

const steps = [
  { n: '01', title: 'Add your clients', text: 'Create your free account and add the people you bill.' },
  { n: '02', title: 'Send invoices', text: 'Build itemised invoices with tax in under a minute.' },
  { n: '03', title: 'Get paid & track it', text: 'Mark payments, watch revenue grow on your dashboard.' },
];

function MockDashboard() {
  return (
    <div className="pointer-events-none select-none rounded-2xl border border-white/10 bg-white/5 p-4 shadow-2xl backdrop-blur">
      <div className="grid grid-cols-3 gap-3">
        {[
          { Icon: Wallet, label: 'Revenue', value: '₹4,51,960', tint: 'text-brand-300' },
          { Icon: Clock, label: 'Outstanding', value: '₹1,33,340', tint: 'text-blue-300' },
          { Icon: AlertCircle, label: 'Overdue', value: '₹35,400', tint: 'text-red-300' },
        ].map(({ Icon, label, value, tint }) => (
          <div key={label} className="rounded-xl bg-white/10 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Icon size={12} className={tint} /> {label}
            </div>
            <p className="mt-1 text-sm font-bold text-white">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-white/10 p-3">
        <p className="mb-2 text-[11px] text-slate-400">Revenue — last 6 months</p>
        <div className="flex h-20 items-end gap-2">
          {[35, 55, 42, 70, 58, 88].map((h, i) => (
            <div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-brand-600 to-brand-400" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {[
          { num: 'INV-2026-0011', name: 'Sara Khan', amt: '₹67,256', status: 'Sent', tint: 'bg-blue-400/20 text-blue-300' },
          { num: 'INV-2026-0006', name: 'Elena Rossi', amt: '₹82,600', status: 'Paid', tint: 'bg-brand-400/20 text-brand-300' },
        ].map((r) => (
          <div key={r.num} className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2 text-[11px]">
            <span className="font-semibold text-white">{r.num}</span>
            <span className="text-slate-400">{r.name}</span>
            <span className="font-bold text-white">{r.amt}</span>
            <span className={`rounded-full px-2 py-0.5 font-semibold ${r.tint}`}>{r.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-surface">
      {/* ── Hero ─────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-ink-900">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-brand-400/10 blur-3xl" />

        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Logo dark size={38} />
          <nav className="flex items-center gap-3">
            <ThemeToggle variant="dark-surface" />
            {user ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-500"
              >
                Open dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-300 transition hover:text-white"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-500"
                >
                  Get started free
                </Link>
              </>
            )}
          </nav>
        </header>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-12 lg:grid-cols-2 lg:pt-16">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-400/10 px-3 py-1 text-xs font-semibold text-brand-300">
              Built for freelancers & small studios
            </p>
            <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl">
              Invoice your clients.
              <br />
              <span className="bg-gradient-to-r from-brand-300 to-brand-500 bg-clip-text text-transparent">
                Get paid on time.
              </span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-slate-400">
              InvoiceFlow turns billing from a monthly headache into a one-minute task — invoices, clients and
              revenue analytics in one simple workspace.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-900/40 transition hover:bg-brand-500"
              >
                {user ? 'Open your dashboard' : 'Start invoicing free'} <ArrowRight size={16} />
              </Link>
              {!user && (
                <Link to="/login" className="text-sm font-semibold text-slate-300 transition hover:text-white">
                  I already have an account
                </Link>
              )}
            </div>
            <p className="mt-4 text-xs text-slate-500">Free forever plan · No card required</p>
          </div>
          <MockDashboard />
        </div>
      </div>

      {/* ── Features ─────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-3xl font-extrabold text-slate-900">Everything billing, nothing bloated</h2>
          <p className="mt-3 text-slate-500">
            The tools you actually need to run your billing — and none of the enterprise clutter you don't.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-surface p-6 transition hover:border-brand-300 hover:shadow-md">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────── */}
      <section className="border-y border-slate-100 bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-extrabold text-slate-900">Up and running in minutes</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="relative rounded-2xl bg-surface p-6 shadow-sm">
                <span className="text-4xl font-extrabold text-brand-100">{s.n}</span>
                <h3 className="mt-2 font-bold text-slate-900">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-extrabold text-slate-900">Simple, honest pricing</h2>
        <p className="mt-3 text-center text-slate-500">Start free. Upgrade only when your business grows.</p>
        <div className="mx-auto mt-12 grid max-w-3xl gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-8">
            <h3 className="font-bold text-slate-900">Free</h3>
            <p className="mt-2 text-4xl font-extrabold text-slate-900">
              $0<span className="text-base font-medium text-slate-400">/mo</span>
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              {['Up to 3 clients', 'Up to 10 invoices', 'Dashboard analytics', 'Printable invoices'].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check size={15} className="text-brand-500" /> {f}
                </li>
              ))}
            </ul>
            <Link
              to="/register"
              className="mt-8 block rounded-xl border border-slate-300 py-2.5 text-center text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Start free
            </Link>
          </div>
          <div className="relative rounded-2xl border-2 border-brand-500 p-8 shadow-lg shadow-brand-100">
            <span className="absolute -top-3 left-8 rounded-full bg-brand-600 px-3 py-0.5 text-xs font-bold text-white">
              Most popular
            </span>
            <h3 className="font-bold text-slate-900">Pro</h3>
            <p className="mt-2 text-4xl font-extrabold text-slate-900">
              $12<span className="text-base font-medium text-slate-400">/mo</span>
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              {['Unlimited clients', 'Unlimited invoices', 'Email invoices to clients', 'Dashboard analytics', 'Printable invoices', 'Priority support'].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check size={15} className="text-brand-500" /> {f}
                </li>
              ))}
            </ul>
            <Link
              to="/register"
              className="mt-8 block rounded-xl bg-brand-600 py-2.5 text-center text-sm font-bold text-white transition hover:bg-brand-700"
            >
              Go Pro
            </Link>
          </div>
        </div>
      </section>

      {/* ── Final CTA + footer ───────────────────────────── */}
      <section className="relative overflow-hidden bg-ink-900">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-6 py-16 text-center">
          <h2 className="text-3xl font-extrabold text-white">Ready to look professional?</h2>
          <p className="mx-auto mt-3 max-w-md text-slate-400">
            Join InvoiceFlow and send your first invoice in the next five minutes.
          </p>
          <Link
            to={user ? '/dashboard' : '/register'}
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-8 py-3 text-sm font-bold text-white transition hover:bg-brand-500"
          >
            {user ? 'Open your dashboard' : 'Create your free account'} <ArrowRight size={16} />
          </Link>
          <div className="mt-12 border-t border-white/10">
            <Footer dark />
          </div>
        </div>
      </section>
    </div>
  );
}
