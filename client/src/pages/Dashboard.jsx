import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Plus, Wallet, Clock, AlertCircle, Users } from 'lucide-react';
import api from '../api/client.js';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { fmtMoney, fmtDate } from '../utils/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const PIE_COLORS = { paid: '#2f9d83', sent: '#3b82f6', overdue: '#ef4444', draft: '#94a3b8' };

export default function Dashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const chartGrid = dark ? '#273349' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: dark ? '#111a2b' : '#ffffff',
    border: `1px solid ${dark ? '#273349' : '#e2e8f0'}`,
    borderRadius: 8,
    color: dark ? '#eef2f8' : '#0f172a',
  };
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  if (error) return <div className="rounded-lg bg-red-50 p-4 text-red-700">{error}</div>;
  if (!data) return <div className="text-slate-500">Loading dashboard…</div>;

  const { stats, statusCounts, monthly, recentInvoices, usage } = data;
  const pieData = Object.entries(statusCounts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  const atLimit =
    usage.plan === 'free' &&
    (usage.clients.used >= usage.clients.limit || usage.invoices.used >= usage.invoices.limit);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-sm text-slate-500">Here's how your business is doing.</p>
        </div>
        <Link
          to="/invoices/new"
          className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Plus size={16} /> New Invoice
        </Link>
      </div>

      {atLimit && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
          <div>
            <p className="font-semibold text-amber-800">You've reached your Free plan limit</p>
            <p className="text-sm text-amber-700">
              {usage.clients.used}/{usage.clients.limit} clients · {usage.invoices.used}/{usage.invoices.limit} invoices used
            </p>
          </div>
          <Link to="/billing" className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
            Upgrade to Pro
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Revenue" value={fmtMoney(stats.totalRevenue)} sub="from paid invoices" accent="text-brand-700" Icon={Wallet} iconClass="bg-brand-50 text-brand-600" />
        <StatCard label="Outstanding" value={fmtMoney(stats.outstanding)} sub="awaiting payment" accent="text-blue-600" Icon={Clock} iconClass="bg-blue-50 text-blue-600" />
        <StatCard label="Overdue" value={fmtMoney(stats.overdueAmount)} sub={`${statusCounts.overdue} invoice(s)`} accent="text-red-600" Icon={AlertCircle} iconClass="bg-red-50 text-red-600" />
        <StatCard label="Clients" value={stats.clientCount} sub={`${stats.invoiceCount} total invoices`} Icon={Users} iconClass="bg-slate-100 text-slate-500" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-surface p-5 shadow-sm lg:col-span-2">
          <h2 className="mb-4 font-semibold text-slate-900">Revenue — last 6 months</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={monthly} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2f9d83" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2f9d83" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [fmtMoney(v), name === 'revenue' ? 'Collected' : 'Invoiced']} />
              <Area type="monotone" dataKey="invoiced" stroke="#b6e6d7" fill="none" strokeWidth={2} />
              <Area type="monotone" dataKey="revenue" stroke="#21836d" fill="url(#rev)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-surface p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-900">Invoice status</h2>
          {pieData.length === 0 ? (
            <p className="text-sm text-slate-400">No invoices yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} stroke={dark ? '#111a2b' : '#ffffff'}>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={PIE_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend formatter={(v) => <span className="capitalize text-sm">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-surface shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Recent invoices</h2>
          <Link to="/invoices" className="text-sm font-medium text-brand-600 hover:underline">
            View all →
          </Link>
        </div>
        {recentInvoices.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-400">
            No invoices yet.{' '}
            <Link to="/invoices/new" className="text-brand-600 hover:underline">
              Create your first invoice
            </Link>
          </p>
        ) : (
          <table className="w-full text-sm">
            <tbody>
              {recentInvoices.map((inv) => (
                <tr key={inv._id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-brand-600">
                    <Link to={`/invoices/${inv._id}`}>{inv.number}</Link>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{inv.client?.name}</td>
                  <td className="px-5 py-3 text-slate-500">due {fmtDate(inv.dueDate)}</td>
                  <td className="px-5 py-3 font-semibold text-slate-800">{fmtMoney(inv.total)}</td>
                  <td className="px-5 py-3 text-right">
                    <StatusBadge status={inv.status} />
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
