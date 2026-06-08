// src/pages/NewInvoice.js
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function rupee(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });
}

const emptyItem = () => ({ description: '', quantity: 1, unit_price: '' });

export default function NewInvoice() {
  const navigate  = useNavigate();
  const [clients, setClients]   = useState([]);
  const [error, setError]       = useState('');
  const [saving, setSaving]     = useState(false);

  const [form, setForm] = useState({
    client_id:  '',
    invoice_no: 'INV-' + String(Date.now()).slice(-4),
    issue_date: new Date().toISOString().slice(0, 10),
    due_date:   '',
    tax_rate:   0,
    notes:      '',
  });
  const [items, setItems] = useState([emptyItem()]);

  useEffect(() => {
    api.get('/clients/index.php').then(r => setClients(r.data));
  }, []);

  function handleFormChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleItemChange(index, field, value) {
    setItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
  }

  function addItem() { setItems(prev => [...prev, emptyItem()]); }

  function removeItem(index) {
    if (items.length === 1) return;
    setItems(prev => prev.filter((_, i) => i !== index));
  }

  // Auto-calculate totals
  const subtotal   = items.reduce((sum, it) => sum + (parseFloat(it.quantity) || 0) * (parseFloat(it.unit_price) || 0), 0);
  const taxAmount  = subtotal * (parseFloat(form.tax_rate) || 0) / 100;
  const grandTotal = subtotal + taxAmount;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setSaving(true);
    try {
      const payload = { ...form, items };
      const res = await api.post('/invoices/index.php', payload);
      navigate(`/invoices/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create invoice.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-slate-800">New Invoice</h1>
        <p className="text-slate-500 mt-1">Fill in the details below to create a new invoice.</p>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Invoice details */}
        <div className="card">
          <h2 className="font-display font-bold text-lg text-slate-800 mb-5">Invoice Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Client *</label>
              <select name="client_id" required value={form.client_id} onChange={handleFormChange} className="input">
                <option value="">Select a client…</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Invoice Number *</label>
              <input name="invoice_no" required value={form.invoice_no} onChange={handleFormChange} className="input" />
            </div>
            <div>
              <label className="label">Issue Date *</label>
              <input name="issue_date" type="date" required value={form.issue_date} onChange={handleFormChange} className="input" />
            </div>
            <div>
              <label className="label">Due Date *</label>
              <input name="due_date" type="date" required value={form.due_date} onChange={handleFormChange} className="input" />
            </div>
            <div>
              <label className="label">Tax Rate (%)</label>
              <input name="tax_rate" type="number" min="0" max="100" step="0.01" value={form.tax_rate} onChange={handleFormChange} className="input" placeholder="e.g. 18 for GST" />
            </div>
            <div>
              <label className="label">Notes</label>
              <input name="notes" value={form.notes} onChange={handleFormChange} className="input" placeholder="Optional payment notes" />
            </div>
          </div>
        </div>

        {/* Line items */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-bold text-lg text-slate-800">Line Items</h2>
            <button type="button" onClick={addItem} className="btn-secondary text-sm px-3 py-1.5">+ Add Row</button>
          </div>

          <div className="space-y-3">
            {/* Header row */}
            <div className="grid grid-cols-12 gap-3 text-xs font-medium text-slate-500 px-1">
              <div className="col-span-6">Description</div>
              <div className="col-span-2">Qty</div>
              <div className="col-span-3">Unit Price (₹)</div>
              <div className="col-span-1"></div>
            </div>

            {items.map((item, i) => (
              <div key={i} className="grid grid-cols-12 gap-3 items-center">
                <div className="col-span-6">
                  <input value={item.description} onChange={e => handleItemChange(i, 'description', e.target.value)}
                    className="input" placeholder="Service or product description" required />
                </div>
                <div className="col-span-2">
                  <input type="number" min="0.01" step="0.01" value={item.quantity}
                    onChange={e => handleItemChange(i, 'quantity', e.target.value)} className="input" />
                </div>
                <div className="col-span-3">
                  <input type="number" min="0" step="0.01" value={item.unit_price}
                    onChange={e => handleItemChange(i, 'unit_price', e.target.value)} className="input" placeholder="0.00" required />
                </div>
                <div className="col-span-1 text-right">
                  <button type="button" onClick={() => removeItem(i)}
                    className="text-slate-400 hover:text-red-500 transition-colors text-lg font-bold w-8 h-8 flex items-center justify-center">
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-medium">{rupee(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax ({form.tax_rate || 0}%)</span>
                <span className="font-medium">{rupee(taxAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-800 text-base pt-2 border-t border-slate-200">
                <span>Grand Total</span>
                <span>{rupee(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Creating…' : 'Create Invoice'}
          </button>
          <button type="button" onClick={() => navigate('/invoices')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}