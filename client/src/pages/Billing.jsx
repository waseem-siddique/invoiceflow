import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import api from '../api/client.js';
import Modal from '../components/Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Billing() {
  const { user, setUser } = useAuth();
  const [plans, setPlans] = useState([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/billing/plans').then((res) => setPlans(res.data.plans));
  }, []);

  const upgrade = async () => {
    setBusy(true);
    try {
      const res = await api.post('/billing/upgrade');
      setUser(res.data.user);
      setMessage(res.data.message);
      setCheckoutOpen(false);
    } finally {
      setBusy(false);
    }
  };

  const downgrade = async () => {
    if (!window.confirm('Downgrade to Free? Existing data is kept, but free limits apply to new items.')) return;
    const res = await api.post('/billing/downgrade');
    setUser(res.data.user);
    setMessage(res.data.message);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Billing & Plan</h1>
        <p className="text-sm text-slate-500">
          You are currently on the <span className="font-semibold capitalize">{user?.plan}</span> plan.
        </p>
      </div>

      {message && <div className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}

      <div className="grid gap-6 md:grid-cols-2 max-w-3xl">
        {plans.map((plan) => {
          const isCurrent = user?.plan === plan.id;
          return (
            <div
              key={plan.id}
              className={`relative rounded-2xl border bg-surface p-6 shadow-sm ${
                plan.id === 'pro' ? 'border-brand-300 ring-1 ring-brand-200' : 'border-slate-200'
              }`}
            >
              {plan.id === 'pro' && (
                <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-0.5 text-xs font-semibold text-white">
                  Most popular
                </span>
              )}
              <h2 className="text-lg font-bold text-slate-900">{plan.name}</h2>
              <p className="mt-2">
                <span className="text-3xl font-extrabold text-slate-900">${plan.price}</span>
                <span className="text-sm text-slate-500">/month</span>
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check size={15} className="shrink-0 text-brand-500" /> {f}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                {isCurrent ? (
                  <button disabled className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 text-sm font-semibold text-slate-400">
                    Current plan
                  </button>
                ) : plan.id === 'pro' ? (
                  <button
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Upgrade to Pro
                  </button>
                ) : (
                  <button
                    onClick={downgrade}
                    className="w-full rounded-lg border border-slate-300 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Downgrade to Free
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={checkoutOpen} title="Checkout — Pro plan" onClose={() => setCheckoutOpen(false)}>
        <div className="space-y-4">
          <div className="rounded-lg bg-slate-50 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">InvoiceFlow Pro (monthly)</span>
              <span className="font-semibold text-slate-900">$12.00</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
              <span>Total due today</span>
              <span>$12.00</span>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            This is a demo checkout — no real payment is processed. In production this would integrate a payment
            gateway like Stripe or Razorpay.
          </p>
          <button
            onClick={upgrade}
            disabled={busy}
            className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {busy ? 'Processing…' : 'Pay $12.00 & upgrade'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
