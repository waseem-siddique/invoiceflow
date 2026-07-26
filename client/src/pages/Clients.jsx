import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import api from '../api/client.js';
import Modal from '../components/Modal.jsx';

const emptyForm = { name: '', email: '', phone: '', company: '', address: '', notes: '' };

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [planLimit, setPlanLimit] = useState('');

  const load = async (q = '') => {
    const res = await api.get('/clients', { params: q ? { search: q } : {} });
    setClients(res.data.clients);
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (client) => {
    setEditing(client);
    setForm({ ...emptyForm, ...client });
    setError('');
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) await api.put(`/clients/${editing._id}`, form);
      else await api.post('/clients', form);
      setModalOpen(false);
      load(search);
    } catch (err) {
      if (err.response?.data?.code === 'PLAN_LIMIT') {
        setModalOpen(false);
        setPlanLimit(err.response.data.message);
      } else {
        setError(err.response?.data?.message || 'Failed to save client');
      }
    }
  };

  const remove = async (client) => {
    if (!window.confirm(`Delete client "${client.name}"?`)) return;
    try {
      await api.delete(`/clients/${client._id}`);
      load(search);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const input =
    'mt-1 mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clients</h1>
          <p className="text-sm text-slate-500">{clients.length} client(s)</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Plus size={16} /> Add Client
        </button>
      </div>

      {planLimit && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
          <p className="text-sm font-medium text-amber-800">{planLimit}</p>
          <Link to="/billing" className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700">
            Upgrade to Pro
          </Link>
        </div>
      )}

      <div className="relative max-w-sm">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or company…"
          className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-surface shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Company</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Phone</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                  No clients yet. Add your first client to start invoicing.
                </td>
              </tr>
            )}
            {clients.map((c) => (
              <tr key={c._id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-3">
                  <Link to={`/clients/${c._id}`} className="font-medium text-brand-700 hover:underline">
                    {c.name}
                  </Link>
                </td>
                <td className="px-5 py-3 text-slate-600">{c.company || '—'}</td>
                <td className="px-5 py-3 text-slate-600">{c.email}</td>
                <td className="px-5 py-3 text-slate-600">{c.phone || '—'}</td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => openEdit(c)} title="Edit" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-700">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(c)} title="Delete" className="ml-1 rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600">
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title={editing ? 'Edit client' : 'Add client'} onClose={() => setModalOpen(false)}>
        <form onSubmit={save}>
          {error && <div className="mb-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}
          <label className="text-sm font-medium text-slate-700">Name *</label>
          <input required value={form.name} onChange={set('name')} className={input} />
          <label className="text-sm font-medium text-slate-700">Email *</label>
          <input type="email" required value={form.email} onChange={set('email')} className={input} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Phone</label>
              <input value={form.phone} onChange={set('phone')} className={input} />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Company</label>
              <input value={form.company} onChange={set('company')} className={input} />
            </div>
          </div>
          <label className="text-sm font-medium text-slate-700">Address</label>
          <input value={form.address} onChange={set('address')} className={input} />
          <label className="text-sm font-medium text-slate-700">Notes</label>
          <textarea value={form.notes} onChange={set('notes')} rows={2} className={input} />
          <div className="mt-2 flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              {editing ? 'Save changes' : 'Add client'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
