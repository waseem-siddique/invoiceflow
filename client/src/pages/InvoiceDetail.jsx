import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, Send, CheckCircle2, Pencil, Mail, Lock } from 'lucide-react';
import api from '../api/client.js';
import { LogoMark } from '../components/Logo.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { fmtMoney, fmtDate } from '../utils/format.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [sending, setSending] = useState(false);

  const load = () => {
    api
      .get(`/invoices/${id}`)
      .then((res) => setInvoice(res.data.invoice))
      .catch((err) => setError(err.response?.data?.message || 'Invoice not found'));
  };

  useEffect(load, [id]);

  if (error) return <div className="rounded-lg bg-red-50 p-4 text-red-700">{error}</div>;
  if (!invoice) return <div className="text-slate-500">Loading…</div>;

  const setStatus = async (status) => {
    const res = await api.patch(`/invoices/${id}/status`, { status });
    setInvoice({ ...invoice, ...res.data.invoice, client: invoice.client });
  };

  const isPro = user?.plan === 'pro';

  const emailToClient = async () => {
    if (!isPro) {
      setNotice('PRO_FEATURE');
      return;
    }
    setSending(true);
    setNotice('');
    try {
      const res = await api.post(`/invoices/${id}/send`);
      setInvoice({ ...invoice, ...res.data.invoice, client: invoice.client });
      setNotice(res.data.message);
    } catch (err) {
      if (err.response?.data?.code === 'PRO_FEATURE') setNotice('PRO_FEATURE');
      else setNotice(err.response?.data?.message || 'Failed to send the invoice email');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="no-print flex items-center justify-between">
        <button onClick={() => navigate('/invoices')} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700">
          <ArrowLeft size={15} /> Back to invoices
        </button>
        <div className="flex gap-3">
          {invoice.status === 'draft' && (
            <button onClick={() => setStatus('sent')} className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
              <Send size={15} /> Mark sent
            </button>
          )}
          {invoice.status === 'sent' && (
            <button onClick={() => setStatus('paid')} className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              <CheckCircle2 size={15} /> Mark paid
            </button>
          )}
          {invoice.status !== 'paid' && (
            <Link to={`/invoices/${id}/edit`} className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
              <Pencil size={14} /> Edit
            </Link>
          )}
          <button
            onClick={emailToClient}
            disabled={sending}
            title={isPro ? 'Email this invoice to the client' : 'Pro feature — upgrade to unlock'}
            className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {isPro ? <Mail size={15} /> : <Lock size={13} />} {sending ? 'Sending…' : 'Email to client'}
            {!isPro && (
              <span className="ml-0.5 rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                Pro
              </span>
            )}
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-1.5 rounded-lg bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-800">
            <Printer size={15} /> Print / PDF
          </button>
        </div>
      </div>

      {notice === 'PRO_FEATURE' ? (
        <div className="no-print flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
          <p className="text-sm font-medium text-amber-800">
            Emailing invoices to clients is a <span className="font-bold">Pro</span> feature.
          </p>
          <Link to="/billing" className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
            Upgrade to Pro
          </Link>
        </div>
      ) : notice ? (
        <div className="no-print rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-700">{notice}</div>
      ) : null}

      <div className="print-area rounded-xl border border-slate-200 bg-surface p-8 shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-100 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark size={34} />
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">INVOICE</h1>
            </div>
            <p className="mt-2 text-sm font-semibold text-brand-700">{invoice.number}</p>
            <div className="mt-2">
              <StatusBadge status={invoice.effectiveStatus} />
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-slate-900">{user?.company || user?.name}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 py-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Billed to</p>
            <p className="mt-1 font-semibold text-slate-800">{invoice.client?.name}</p>
            {invoice.client?.company && <p className="text-sm text-slate-600">{invoice.client.company}</p>}
            <p className="text-sm text-slate-600">{invoice.client?.email}</p>
            {invoice.client?.address && <p className="text-sm text-slate-600">{invoice.client.address}</p>}
          </div>
          <div className="text-right text-sm">
            <p className="text-slate-500">
              Issue date: <span className="font-medium text-slate-800">{fmtDate(invoice.issueDate)}</span>
            </p>
            <p className="mt-1 text-slate-500">
              Due date: <span className="font-medium text-slate-800">{fmtDate(invoice.dueDate)}</span>
            </p>
            {invoice.paidAt && (
              <p className="mt-1 text-emerald-600 font-medium">Paid on {fmtDate(invoice.paidAt)}</p>
            )}
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
              <th className="py-2">Description</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Rate</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((it, i) => (
              <tr key={i} className="border-b border-slate-50">
                <td className="py-3 text-slate-800">{it.description}</td>
                <td className="py-3 text-right text-slate-600">{it.quantity}</td>
                <td className="py-3 text-right text-slate-600">{fmtMoney(it.rate)}</td>
                <td className="py-3 text-right font-medium text-slate-800">{fmtMoney(it.quantity * it.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end">
          <div className="w-56 space-y-2 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span className="font-medium text-slate-800">{fmtMoney(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Tax ({invoice.taxRate}%)</span>
              <span className="font-medium text-slate-800">{fmtMoney(invoice.taxAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Total</span>
              <span>{fmtMoney(invoice.total)}</span>
            </div>
          </div>
        </div>

        {invoice.notes && (
          <p className="mt-8 border-t border-slate-100 pt-4 text-sm italic text-slate-500">{invoice.notes}</p>
        )}
      </div>
    </div>
  );
}
