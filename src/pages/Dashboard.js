// src/pages/Dashboard.js
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function rupee(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });
}

function StatCard({ label, value, color, icon }) {
  return (
    <div className="card flex items-start gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-display font-bold text-slate-800 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function statusBadge(status) {
  const map = { paid: 'badge-paid', sent: 'badge-sent', overdue: 'badge-overdue', draft: 'badge-draft' };
  return <span className={map[status] || 'badge-draft'}>{status}</span>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/index.php')
      .then(r => setData(r.data))
      .catch(err => {
        if (err.response?.status === 401) {
          navigate('/login');
        } else {
          setError('Could not load dashboard. Please try again.');
        }
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  if (loading) return (
    <div className="p-10 text-slate-400">Loading dashboard…</div>
  );

  if (error) return (
    <div className="p-10">
      <h1 className="font-display text-3xl font-bold text-slate-800 mb-4">Dashboard</h1>
      <p className="text-red-500">{error}</p>
      <button onClick={() => navigate('/login')} className="btn-primary mt-4">
        Go to Login
      </button>
    </div>
  );

  if (!data) return (
    <div className="p-10">
      <h1 className="font-display text-3xl font-bold text-slate-800 mb-4">Dashboard</h1>
      <p className="text-slate-500">No data available. Please login again.</p>
      <button onClick={() => navigate('/login')} className="btn-primary mt-4">
        Go to Login
      </button>
    </div>
  );

  return (
    <div className="p-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-slate-800">
          Good day, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 mt-1">Here's your business at a glance.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Revenue"  value={rupee(data.total_revenue)}  color="bg-emerald-100" icon="💰" />
        <StatCard label="Pending Amount" value={rupee(data.pending_amount)} color="bg-blue-100"    icon="⏳" />
        <StatCard label="Overdue Amount" value={rupee(data.overdue_amount)} color="bg-red-100"     icon="⚠️" />
        <StatCard label="Total Clients"  value={data.total_clients ?? 0}    color="bg-violet-100"  icon="👥" />
      </div>

      {/* Invoice counts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Invoices', val: data.total_invoices },
          { label: 'Paid',           val: data.paid_count },
          { label: 'Pending',        val: data.pending_count },
          { label: 'Overdue',        val: data.overdue_count },
        ].map(item => (
          <div key={item.label} className="card text-center py-5">
            <p className="text-3xl font-display font-bold text-brand-500">{item.val ?? 0}</p>
            <p className="text-sm text-slate-500 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Recent invoices */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-lg text-slate-800">Recent Invoices</h2>
          <Link to="/invoices" className="text-brand-500 text-sm font-semibold hover:underline">View all →</Link>
        </div>

        {!data.recent_invoices || data.recent_invoices.length === 0 ? (
          <p className="text-slate-400 text-sm py-6 text-center">
            No invoices yet.{' '}
            <Link to="/invoices/new" className="text-brand-500 font-semibold">Create one →</Link>
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left pb-3 text-slate-500 font-medium">Invoice #</th>
                <th className="text-left pb-3 text-slate-500 font-medium">Client</th>
                <th className="text-left pb-3 text-slate-500 font-medium">Due</th>
                <th className="text-left pb-3 text-slate-500 font-medium">Status</th>
                <th className="text-right pb-3 text-slate-500 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.recent_invoices.map(inv => (
                <tr key={inv.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="py-3">
                    <Link to={`/invoices/${inv.id}`} className="text-brand-500 font-semibold hover:underline">
                      {inv.invoice_no}
                    </Link>
                  </td>
                  <td className="py-3 text-slate-700">{inv.client_name}</td>
                  <td className="py-3 text-slate-500">{inv.due_date}</td>
                  <td className="py-3">{statusBadge(inv.status)}</td>
                  <td className="py-3 text-right font-semibold text-slate-800">{rupee(inv.grand_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}