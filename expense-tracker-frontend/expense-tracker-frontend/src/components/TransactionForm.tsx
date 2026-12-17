import { useState, type FormEvent } from 'react';
import api, { errorMessage } from '../lib/api';
import { todayIso } from '../lib/format';
import type { Category, Transaction, TxType } from '../lib/types';

interface Props {
  categories: Category[];
  initial?: Transaction;
  onSaved: (tx: Transaction) => void;
  onCancel: () => void;
}

export default function TransactionForm({ categories, initial, onSaved, onCancel }: Props) {
  const [type, setType] = useState<TxType>(initial?.type ?? 'expense');
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [date, setDate] = useState(initial?.date ?? todayIso());
  const [categoryId, setCategoryId] = useState(initial?.category_id ? String(initial.category_id) : '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n = Number(amount.replace(/,/g, ''));
    if (!Number.isFinite(n) || n <= 0) return setError('Enter an amount above zero.');
    setSaving(true);
    setError('');
    const body = { type, amount: n, description: description.trim() || null, date, category_id: categoryId ? Number(categoryId) : null };
    try {
      const res = initial ? await api.put<Transaction>(`/transactions/${initial.id}`, body) : await api.post<Transaction>('/transactions', body);
      onSaved(res.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="k-type-toggle" role="group" aria-label="Type">
        {(['expense', 'income'] as const).map((t) => (
          <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}>
            {t === 'expense' ? 'Money out' : 'Money in'}
          </button>
        ))}
      </div>
      <div className="k-grid-form">
        <label className="k-field">
          <span>Amount</span>
          <span className="k-input-wrap">
            <span className="k-affix">₹</span>
            <input className="k-input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" required />
          </span>
        </label>
        <label className="k-field">
          <span>Date</span>
          <input className="k-input" type="date" value={date} max={todayIso()} onChange={(e) => setDate(e.target.value)} required />
        </label>
      </div>
      <label className="k-field">
        <span>Merchant or note</span>
        <input className="k-input" value={description} maxLength={200} onChange={(e) => setDescription(e.target.value)} placeholder={type === 'expense' ? 'e.g. Swiggy' : 'e.g. Salary'} />
      </label>
      <label className="k-field">
        <span>Category</span>
        <select className="k-input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Uncategorised</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p className="k-alert k-alert-error" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      )}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button type="button" className="k-btn k-btn-ghost k-press" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="k-btn k-btn-primary k-press" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add transaction'}
        </button>
      </div>
    </form>
  );
}
