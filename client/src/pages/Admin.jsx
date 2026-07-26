import { useEffect, useState } from 'react';
import api from '../api/client.js';
import StatCard from '../components/StatCard.jsx';
import { fmtDate } from '../utils/format.js';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);

  const load = async () => {
    const [u, s] = await Promise.all([api.get('/admin/users'), api.get('/admin/stats')]);
    setUsers(u.data.users);
    setStats(s.data.stats);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (user) => {
    try {
      await api.patch(`/admin/users/${user._id}`, { active: !user.active });
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin panel</h1>
        <p className="text-sm text-slate-500">Platform overview and user management.</p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total users" value={stats.userCount} />
          <StatCard label="Pro subscribers" value={stats.proCount} accent="text-brand-600" />
          <StatCard label="Total clients" value={stats.clientCount} />
          <StatCard label="Total invoices" value={stats.invoiceCount} />
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-surface shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3">User</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Plan</th>
              <th className="px-5 py-3">Clients</th>
              <th className="px-5 py-3">Invoices</th>
              <th className="px-5 py-3">Joined</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-3">
                  <p className="font-medium text-slate-800">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-5 py-3 capitalize text-slate-600">{u.role}</td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      u.plan === 'pro' ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {u.plan}
                  </span>
                </td>
                <td className="px-5 py-3 text-slate-600">{u.clientCount}</td>
                <td className="px-5 py-3 text-slate-600">{u.invoiceCount}</td>
                <td className="px-5 py-3 text-slate-500">{fmtDate(u.createdAt)}</td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      u.active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {u.active ? 'Active' : 'Deactivated'}
                  </span>
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => toggleActive(u)}
                    className={`font-medium hover:underline ${u.active ? 'text-red-600' : 'text-emerald-600'}`}
                  >
                    {u.active ? 'Deactivate' : 'Activate'}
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
