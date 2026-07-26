import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Download } from 'lucide-react';
import api from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { fmtMoney, fmtDate } from '../utils/format.js';

const FILTERS = ['all', 'draft', 'sent', 'paid', 'overdue'];

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [filter, setFilter] = useState('all');
  const [planLimit, setPlanLimit] = useState('');

  const load = async () => {
    const params = filter === 'all' ? {} : { status: filter };
    const res = await api.get('/invoices', { params });
    setInvoices(res.data.invoices);
  };

  useEffect(() => {
    load();
  }, [filter]);

  const setStatus = async (inv, status) => {
    await api.patch(`/invoices/${inv._id}/status`, { status });
    load();
  };

  const remove = async (inv) => {
    if (!window.confirm(`Delete invoice ${inv.number}?`)) return;
    await api.delete(`/invoices/${inv._id}`);
    load();
  };

  const exportCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['Invoice', 'Client', 'Company', 'Issued', 'Due', 'Subtotal', 'Tax %', 'Total', 'Status'];
    const rows = invoices.map((inv) =>
      [
        inv.number,
        inv.client?.name,
        inv.client?.company,
        fmtDate(inv.issueDate),
        fmtDate(inv.dueDate),
        inv.subtotal,
        inv.taxRate,
        inv.total,
        inv.effectiveStatus,
      ].map(esc).join(',')
    );
    const blob = new Blob(['﻿' + [header.map(esc).join(','), ...rows].join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `invoiceflow-invoices-${filter}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Invoices</h1>
          <p className="text-sm text-slate-500">{invoices.length} invoice(s)</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportCsv}
            disabled={invoices.length === 0}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-surface px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <Download size={15} /> Export CSV
          </button>
          <Link
            to="/invoices/new"
            className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <Plus size={16} /> New Invoice
          </Link>
        </div>
      </div>

      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition ${
              filter === f ? 'bg-brand-600 text-white' : 'bg-surface text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-surface shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3">Invoice</th>
              <th className="px-5 py-3">Client</th>
              <th className="px-5 py-3">Issued</th>
              <th className="px-5 py-3">Due</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-slate-400">
                  No invoices{filter !== 'all' ? ` with status "${filter}"` : ''}.
                </td>
              </tr>
            )}
            {invoices.map((inv) => (
              <tr key={inv._id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-3">
                  <Link to={`/invoices/${inv._id}`} className="font-medium text-brand-600 hover:underline">
                    {inv.number}
                  </Link>
                </td>
                <td className="px-5 py-3 text-slate-700">{inv.client?.name}</td>
                <td className="px-5 py-3 text-slate-500">{fmtDate(inv.issueDate)}</td>
                <td className="px-5 py-3 text-slate-500">{fmtDate(inv.dueDate)}</td>
                <td className="px-5 py-3 font-semibold text-slate-800">{fmtMoney(inv.total)}</td>
                <td className="px-5 py-3">
                  <StatusBadge status={inv.effectiveStatus} />
                </td>
                <td className="px-5 py-3 text-right space-x-3 whitespace-nowrap">
                  {inv.status === 'draft' && (
                    <button onClick={() => setStatus(inv, 'sent')} className="font-medium text-blue-600 hover:underline">
                      Mark sent
                    </button>
                  )}
                  {inv.status === 'sent' && (
                    <button onClick={() => setStatus(inv, 'paid')} className="font-medium text-emerald-600 hover:underline">
                      Mark paid
                    </button>
                  )}
                  {inv.status !== 'paid' && (
                    <Link to={`/invoices/${inv._id}/edit`} className="font-medium text-brand-600 hover:underline">
                      Edit
                    </Link>
                  )}
                  <button onClick={() => remove(inv)} className="font-medium text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
