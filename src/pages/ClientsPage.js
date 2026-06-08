// src/pages/ClientsPage.js
import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function ClientsPage() {
  const [clients, setClients]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState({ name: '', email: '', phone: '', address: '' });
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState('');

  function fetchClients() {
    setLoading(true);
    api.get('/clients/index.php')
      .then(r => setClients(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => { fetchClients(); }, []);

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError(''); setSaving(true);
    try {
      await api.post('/clients/index.php', form);
      setForm({ name: '', email: '', phone: '', address: '' });
      setShowForm(false);
      fetchClients();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add client.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete client "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/clients/index.php?id=${id}`);
      setClients(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete.');
    }
  }

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-800">Clients</h1>
          <p className="text-slate-500 mt-1">{clients.length} client{clients.length !== 1 ? 's' : ''} in your directory</p>
        </div>
        <button onClick={() => setShowForm(v => !v)} className="btn-primary">
          {showForm ? 'Cancel' : '+ Add Client'}
        </button>
      </div>

      {/* Add client form */}
      {showForm && (
        <div className="card mb-6">
          <h2 className="font-display font-bold text-lg text-slate-800 mb-5">New Client</h2>
          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Name *</label>
              <input name="name" required value={form.name} onChange={handleChange} className="input" placeholder="Client name" />
            </div>
            <div>
              <label className="label">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="input" placeholder="client@email.com" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input" placeholder="+91 98765 43210" />
            </div>
            <div>
              <label className="label">Address</label>
              <input name="address" value={form.address} onChange={handleChange} className="input" placeholder="City, State" />
            </div>
            <div className="sm:col-span-2 flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Add Client'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Clients table */}
      <div className="card">
        {loading ? (
          <p className="text-slate-400 text-sm py-8 text-center">Loading clients…</p>
        ) : clients.length === 0 ? (
          <p className="text-slate-400 text-sm py-8 text-center">No clients yet. Add your first one above!</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left pb-3 text-slate-500 font-medium">Name</th>
                <th className="text-left pb-3 text-slate-500 font-medium">Email</th>
                <th className="text-left pb-3 text-slate-500 font-medium">Phone</th>
                <th className="text-left pb-3 text-slate-500 font-medium">Address</th>
                <th className="pb-3"></th>
              </tr>
            </thead>
            <tbody>
              {clients.map(c => (
                <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 font-semibold text-slate-800">{c.name}</td>
                  <td className="py-3 text-slate-600">{c.email || '—'}</td>
                  <td className="py-3 text-slate-600">{c.phone || '—'}</td>
                  <td className="py-3 text-slate-500">{c.address || '—'}</td>
                  <td className="py-3 text-right">
                    <button onClick={() => handleDelete(c.id, c.name)} className="btn-danger text-xs">Delete</button>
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