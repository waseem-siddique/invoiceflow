import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import api from '../api/client.js';
import { fmtMoney } from '../utils/format.js';

const emptyItem = { description: '', quantity: 1, rate: 0 };

function toInputDate(d) {
  return d ? new Date(d).toISOString().slice(0, 10) : '';
}

export default function InvoiceForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({
    client: '',
    issueDate: toInputDate(new Date()),
    dueDate: '',
    taxRate: 18,
    notes: '',
    items: [{ ...emptyItem }],
  });
  const [error, setError] = useState('');
  const [planLimit, setPlanLimit] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/clients').then((res) => setClients(res.data.clients));
    if (isEdit) {
      api.get(`/invoices/${id}`).then((res) => {
        const inv = res.data.invoice;
        setForm({
          client: inv.client?._id || inv.client,
          issueDate: toInputDate(inv.issueDate),
          dueDate: toInputDate(inv.dueDate),
          taxRate: inv.taxRate,
          notes: inv.notes || '',
          items: inv.items.length ? inv.items.map(({ description, quantity, rate }) => ({ description, quantity, rate })) : [{ ...emptyItem }],
        });
      });
    }
  }, [id]);

  const setField = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const setItem = (i, k, v) => {
    const items = form.items.map((it, idx) => (idx === i ? { ...it, [k]: v } : it));
    setForm({ ...form, items });
  };

  const addItem = () => setForm({ ...form, items: [...form.items, { ...emptyItem }] });
  const removeItem = (i) => setForm({ ...form, items: form.items.filter((_, idx) => idx !== i) });

  const subtotal = form.items.reduce((s, it) => s + (Number(it.quantity) || 0) * (Number(it.rate) || 0), 0);
  const tax = (subtotal * (Number(form.taxRate) || 0)) / 100;

  const submit = async (status) => {
    setError('');
    setBusy(true);
    try {
      const payload = { ...form, status };
      if (isEdit) {
        await api.put(`/invoices/${id}`, payload);
        navigate(`/invoices/${id}`);
      } else {
        const res = await api.post('/invoices', payload);
        navigate(`/invoices/${res.data.invoice._id}`);
      }
    } catch (err) {
      if (err.response?.data?.code === 'PLAN_LIMIT') setPlanLimit(err.response.data.message);
      else setError(err.response?.data?.message || 'Failed to save invoice');
      window.scrollTo(0, 0);
    } finally {
      setBusy(false);
    }
  };

  const input =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500';

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{isEdit ? 'Edit invoice' : 'New invoice'}</h1>
        <p className="text-sm text-slate-500">Fill in the details below, then save as draft or send.</p>
      </div>

      {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {planLimit && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
          <p className="text-sm font-medium text-amber-800">{planLimit}</p>
          <Link to="/billing" className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
            Upgrade to Pro
          </Link>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-surface p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">Client *</label>
            <select required value={form.client} onChange={setField('client')} className={input}>
              <option value="">Select a client…</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} {c.company ? `— ${c.company}` : ''}
                </option>
              ))}
            </select>
            {clients.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                No clients yet — <Link to="/clients" className="underline">add one first</Link>.
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Issue date</label>
            <input type="date" value={form.issueDate} onChange={setField('issueDate')} className={input} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Due date *</label>
            <input type="date" required value={form.dueDate} onChange={setField('dueDate')} className={input} />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-slate-700">Line items *</label>
            <button type="button" onClick={addItem} className="flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
              <Plus size={14} /> Add item
            </button>
          </div>
          <div className="space-y-2">
            {form.items.map((it, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  placeholder="Description"
                  value={it.description}
                  onChange={(e) => setItem(i, 'description', e.target.value)}
                  className={`${input} flex-1`}
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Qty"
                  value={it.quantity}
                  onChange={(e) => setItem(i, 'quantity', e.target.value)}
                  className={`${input} w-20`}
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Rate"
                  value={it.rate}
                  onChange={(e) => setItem(i, 'rate', e.target.value)}
                  className={`${input} w-28`}
                />
                <span className="w-24 text-right text-sm font-medium text-slate-700">
                  {fmtMoney((Number(it.quantity) || 0) * (Number(it.rate) || 0))}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(i)}
                  disabled={form.items.length === 1}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                  title="Remove item"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Tax rate (%)</label>
            <input type="number" min="0" max="100" value={form.taxRate} onChange={setField('taxRate')} className={input} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Notes</label>
            <input value={form.notes} onChange={setField('notes')} placeholder="e.g. Thank you for your business!" className={input} />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 text-right text-sm space-y-1">
          <p className="text-slate-500">
            Subtotal: <span className="font-medium text-slate-800">{fmtMoney(subtotal)}</span>
          </p>
          <p className="text-slate-500">
            Tax ({form.taxRate || 0}%): <span className="font-medium text-slate-800">{fmtMoney(tax)}</span>
          </p>
          <p className="text-lg font-bold text-slate-900">Total: {fmtMoney(subtotal + tax)}</p>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          onClick={() => navigate(-1)}
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          disabled={busy}
          onClick={() => submit('draft')}
          className="rounded-lg border border-brand-200 bg-brand-50 px-5 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50"
        >
          Save as draft
        </button>
        <button
          disabled={busy}
          onClick={() => submit('sent')}
          className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {isEdit ? 'Save invoice' : 'Save & mark sent'}
        </button>
      </div>
    </div>
  );
}
