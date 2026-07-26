import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Building2, Plus } from 'lucide-react';
import api from '../api/client.js';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { fmtMoney, fmtDate } from '../utils/format.js';

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/clients/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Client not found'));
  }, [id]);

  if (error) return <div className="rounded-lg bg-red-50 p-4 text-red-700">{error}</div>;
  if (!data) return <div className="text-slate-500">Loading…</div>;

  const { client, invoices } = data;
  let billed = 0;
  let paid = 0;
  let outstanding = 0;
  for (const inv of invoices) {
    billed += inv.total;
    if (inv.effectiveStatus === 'paid') paid += inv.total;
    else if (inv.effectiveStatus !== 'draft') outstanding += inv.total;
  }

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/clients')} className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700">
        <ArrowLeft size={15} /> Back to clients
      </button>

      <div className="flex items-start justify-between rounded-xl border border-slate-200 bg-surface p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{client.name}</h1>
          <div className="mt-2 space-y-1 text-sm text-slate-600">
            {client.company && (
              <p className="flex items-center gap-2">
                <Building2 size={14} className="text-slate-400" /> {client.company}
              </p>
            )}
            <p className="flex items-center gap-2">
              <Mail size={14} className="text-slate-400" /> {client.email}
            </p>
            {client.phone && (
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-slate-400" /> {client.phone}
              </p>
            )}
            {client.address && (
              <p className="flex items-center gap-2">
                <MapPin size={14} className="text-slate-400" /> {client.address}
              </p>
            )}
          </div>
          {client.notes && <p className="mt-3 text-sm italic text-slate-400">{client.notes}</p>}
        </div>
        <Link
          to="/invoices/new"
          className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Plus size={16} /> New Invoice
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total billed" value={fmtMoney(billed)} sub={`${invoices.length} invoice(s)`} />
        <StatCard label="Paid" value={fmtMoney(paid)} accent="text-brand-700" />
        <StatCard label="Outstanding" value={fmtMoney(outstanding)} accent="text-blue-600" />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-surface shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Invoice history</h2>
        </div>
        {invoices.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">No invoices for this client yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Issued</th>
                <th className="px-5 py-3">Due</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv._id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <Link to={`/invoices/${inv._id}`} className="font-medium text-brand-600 hover:underline">
                      {inv.number}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{fmtDate(inv.issueDate)}</td>
                  <td className="px-5 py-3 text-slate-500">{fmtDate(inv.dueDate)}</td>
                  <td className="px-5 py-3 font-semibold text-slate-800">{fmtMoney(inv.total)}</td>
                  <td className="px-5 py-3 text-right">
                    <StatusBadge status={inv.effectiveStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
