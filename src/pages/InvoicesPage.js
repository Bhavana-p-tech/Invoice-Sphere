// src/pages/InvoicesPage.js
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

function rupee(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });
}

function StatusBadge({ status }) {
  const map = { paid: 'badge-paid', sent: 'badge-sent', overdue: 'badge-overdue', draft: 'badge-draft' };
  return <span className={map[status] || 'badge-draft'}>{status}</span>;
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');

  useEffect(() => {
    api.get('/invoices/index.php')
      .then(r => setInvoices(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? invoices : invoices.filter(i => i.status === filter);

  return (
    <div className="p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-800">Invoices</h1>
          <p className="text-slate-500 mt-1">{invoices.length} total invoice{invoices.length !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/invoices/new" className="btn-primary">+ New Invoice</Link>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all', 'draft', 'sent', 'paid', 'overdue'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize ${
              filter === s
                ? 'bg-brand-500 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}>
            {s}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <p className="text-slate-400 text-sm py-8 text-center">Loading invoices…</p>
        ) : filtered.length === 0 ? (
          <p className="text-slate-400 text-sm py-8 text-center">
            No invoices found.{' '}
            <Link to="/invoices/new" className="text-brand-500 font-semibold">Create one →</Link>
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left pb-3 text-slate-500 font-medium">Invoice #</th>
                <th className="text-left pb-3 text-slate-500 font-medium">Client</th>
                <th className="text-left pb-3 text-slate-500 font-medium">Issue Date</th>
                <th className="text-left pb-3 text-slate-500 font-medium">Due Date</th>
                <th className="text-left pb-3 text-slate-500 font-medium">Status</th>
                <th className="text-right pb-3 text-slate-500 font-medium">Total</th>
                <th className="text-right pb-3 text-slate-500 font-medium">Balance</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(inv => (
                <tr key={inv.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-3">
                    <Link to={`/invoices/${inv.id}`} className="text-brand-500 font-semibold hover:underline">
                      {inv.invoice_no}
                    </Link>
                  </td>
                  <td className="py-3 text-slate-700">{inv.client_name}</td>
                  <td className="py-3 text-slate-500">{inv.issue_date}</td>
                  <td className="py-3 text-slate-500">{inv.due_date}</td>
                  <td className="py-3"><StatusBadge status={inv.status} /></td>
                  <td className="py-3 text-right font-semibold text-slate-800">{rupee(inv.grand_total)}</td>
                  <td className="py-3 text-right text-slate-600">{rupee(inv.balance_due)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}