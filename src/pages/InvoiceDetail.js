// src/pages/InvoiceDetail.js
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

function rupee(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });
}

const STATUS_OPTIONS = ['draft', 'sent', 'paid', 'overdue'];

function StatusBadge({ status }) {
  const map = { paid: 'badge-paid', sent: 'badge-sent', overdue: 'badge-overdue', draft: 'badge-draft' };
  return <span className={map[status] || 'badge-draft'}>{status}</span>;
}

export default function InvoiceDetail() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [inv, setInv]           = useState(null);
  const [loading, setLoading]   = useState(true);
  const [payForm, setPayForm]   = useState({ amount: '', payment_date: new Date().toISOString().slice(0, 10), method: 'cash', note: '' });
  const [paying, setPaying]     = useState(false);
  const [payError, setPayError] = useState('');
  const [showPayForm, setShowPayForm] = useState(false);

  function fetchInvoice() {
    setLoading(true);
    api.get(`/invoices/single.php?id=${id}`)
      .then(r => setInv(r.data))
      .catch(() => navigate('/invoices'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { fetchInvoice(); }, [id]);

  async function handleStatusChange(e) {
    const status = e.target.value;
    try {
      await api.put(`/invoices/single.php?id=${id}`, { status });
      setInv(prev => ({ ...prev, status }));
    } catch {}
  }

  async function handleDelete() {
    if (!window.confirm('Delete this invoice permanently?')) return;
    await api.delete(`/invoices/single.php?id=${id}`);
    navigate('/invoices');
  }

  async function handlePayment(e) {
    e.preventDefault();
    setPayError(''); setPaying(true);
    try {
      await api.post('/payments/index.php', { invoice_id: parseInt(id), ...payForm, amount: parseFloat(payForm.amount) });
      setShowPayForm(false);
      setPayForm({ amount: '', payment_date: new Date().toISOString().slice(0, 10), method: 'cash', note: '' });
      fetchInvoice();   // refresh to update totals and status
    } catch (err) {
      setPayError(err.response?.data?.error || 'Payment failed.');
    } finally {
      setPaying(false);
    }
  }

  if (loading) return <div className="p-10 text-slate-400">Loading invoice…</div>;
  if (!inv)    return null;

  const totals = inv.totals || {};

  return (
    <div className="p-8 max-w-4xl">
      {/* Back link */}
      <Link to="/invoices" className="text-brand-500 text-sm hover:underline mb-6 inline-block">← Back to Invoices</Link>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-800">{inv.invoice_no}</h1>
          <p className="text-slate-500 mt-1">Client: <span className="font-semibold text-slate-700">{inv.client_name}</span></p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Status selector */}
          <select value={inv.status} onChange={handleStatusChange}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500">
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <button onClick={() => setShowPayForm(v => !v)} className="btn-primary text-sm">
            + Record Payment
          </button>
          <button onClick={handleDelete} className="btn-danger text-sm">Delete</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="card"><p className="text-xs text-slate-500 mb-1">Status</p><StatusBadge status={inv.status} /></div>
        <div className="card"><p className="text-xs text-slate-500 mb-1">Issue Date</p><p className="font-semibold">{inv.issue_date}</p></div>
        <div className="card"><p className="text-xs text-slate-500 mb-1">Due Date</p><p className="font-semibold">{inv.due_date}</p></div>
      </div>

      {/* Payment form */}
      {showPayForm && (
        <div className="card mb-6 border-brand-200">
          <h2 className="font-display font-bold text-lg text-slate-800 mb-4">Record Payment</h2>
          {payError && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">{payError}</div>}
          <form onSubmit={handlePayment} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Amount (₹) *</label>
              <input type="number" min="0.01" step="0.01" required value={payForm.amount}
                onChange={e => setPayForm(p => ({ ...p, amount: e.target.value }))} className="input" placeholder="0.00" />
            </div>
            <div>
              <label className="label">Payment Date</label>
              <input type="date" value={payForm.payment_date}
                onChange={e => setPayForm(p => ({ ...p, payment_date: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="label">Method</label>
              <select value={payForm.method} onChange={e => setPayForm(p => ({ ...p, method: e.target.value }))} className="input">
                {['cash', 'bank', 'upi', 'card'].map(m => <option key={m} value={m}>{m.toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Note</label>
              <input value={payForm.note} onChange={e => setPayForm(p => ({ ...p, note: e.target.value }))} className="input" placeholder="Optional note" />
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" disabled={paying} className="btn-primary">{paying ? 'Saving…' : 'Save Payment'}</button>
              <button type="button" onClick={() => setShowPayForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Line items */}
      <div className="card mb-6">
        <h2 className="font-display font-bold text-lg text-slate-800 mb-4">Line Items</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="text-left pb-2 text-slate-500 font-medium">Description</th>
              <th className="text-right pb-2 text-slate-500 font-medium">Qty</th>
              <th className="text-right pb-2 text-slate-500 font-medium">Unit Price</th>
              <th className="text-right pb-2 text-slate-500 font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {(inv.items || []).map(item => (
              <tr key={item.id} className="border-b border-slate-50">
                <td className="py-2.5 text-slate-700">{item.description}</td>
                <td className="py-2.5 text-right text-slate-600">{item.quantity}</td>
                <td className="py-2.5 text-right text-slate-600">{rupee(item.unit_price)}</td>
                <td className="py-2.5 text-right font-medium text-slate-800">{rupee(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
          <div className="w-64 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{rupee(totals.subtotal)}</span></div>
            <div className="flex justify-between text-slate-600"><span>Tax ({inv.tax_rate}%)</span><span>{rupee(totals.tax_amount)}</span></div>
            <div className="flex justify-between font-bold text-slate-800 text-base pt-2 border-t border-slate-200"><span>Grand Total</span><span>{rupee(totals.grand_total)}</span></div>
            <div className="flex justify-between text-emerald-600 font-medium"><span>Paid</span><span>{rupee(totals.amount_paid)}</span></div>
            <div className="flex justify-between text-red-600 font-bold"><span>Balance Due</span><span>{rupee(totals.balance_due)}</span></div>
          </div>
        </div>
      </div>

      {/* Payments history */}
      {inv.payments?.length > 0 && (
        <div className="card">
          <h2 className="font-display font-bold text-lg text-slate-800 mb-4">Payment History</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left pb-2 text-slate-500 font-medium">Date</th>
                <th className="text-left pb-2 text-slate-500 font-medium">Method</th>
                <th className="text-left pb-2 text-slate-500 font-medium">Note</th>
                <th className="text-right pb-2 text-slate-500 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {inv.payments.map(p => (
                <tr key={p.id} className="border-b border-slate-50">
                  <td className="py-2.5 text-slate-600">{p.payment_date}</td>
                  <td className="py-2.5 text-slate-600 uppercase">{p.method}</td>
                  <td className="py-2.5 text-slate-500">{p.note || '—'}</td>
                  <td className="py-2.5 text-right font-semibold text-emerald-600">{rupee(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}