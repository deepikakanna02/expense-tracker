import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../lib/api';
import { inr } from '../lib/format';
import type { Category, Transaction } from '../lib/types';
import { DownloadIcon, PlusIcon } from '../components/Icons';
import Modal from '../components/Modal';
import TransactionForm from '../components/TransactionForm';
import TxTable from '../components/TxTable';

const FILTER_KEYS = ['search', 'type', 'category_id', 'start_date', 'end_date'] as const;

export default function Transactions() {
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState<Transaction[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Transaction | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [search, setSearch] = useState(params.get('search') ?? '');

  const query = useMemo(() => {
    const q = new URLSearchParams();
    FILTER_KEYS.forEach((k) => params.get(k) && q.set(k, params.get(k)!));
    return q.toString();
  }, [params]);

  const load = useCallback(async () => {
    try {
      const res = await api.get<Transaction[]>(`/transactions?${query}`);
      setRows(res.data);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api.get<Category[]>('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  // Debounce typing into the search box before updating the URL.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get('search') ?? '') !== search) setFilter('search', search);
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const exportCsv = async () => {
    try {
      const res = await api.get(`/transactions/export.csv?${query}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data as Blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kosh-transactions.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/transactions/${deleting.id}`);
      setRows((r) => r?.filter((t) => t.id !== deleting.id) ?? null);
      setDeleting(null);
    } catch (err) {
      setError(errorMessage(err));
      setDeleting(null);
    }
  };

  const totals = useMemo(() => {
    const income = rows?.filter((r) => r.type === 'income').reduce((a, r) => a + r.amount, 0) ?? 0;
    const expense = rows?.filter((r) => r.type === 'expense').reduce((a, r) => a + r.amount, 0) ?? 0;
    return { income, expense };
  }, [rows]);

  const filtered = query !== '';

  return (
    <main className="k-main" id="main">
      <div className="k-head">
        <div>
          <p className="k-eyebrow">Money in and out</p>
          <h1 className="k-h1">
            All <span className="k-it">transactions</span>
          </h1>
        </div>
        <div className="k-glass k-rf k-cap k-toolbar">
          <button type="button" className="k-btn k-btn-ghost k-press" onClick={exportCsv}>
            <DownloadIcon /> Export CSV
          </button>
          <button type="button" className="k-btn k-btn-primary k-press" onClick={() => setEditing('new')}>
            <PlusIcon /> New transaction
          </button>
        </div>
      </div>

      <section className="k-mat k-card" aria-label="Filters">
        <div className="k-grid-form">
          <label className="k-field" style={{ gridColumn: 'span 2' }}>
            <span>Search</span>
            <input className="k-input" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Merchant, note or category" />
          </label>
          <label className="k-field">
            <span>Type</span>
            <select className="k-input" value={params.get('type') ?? ''} onChange={(e) => setFilter('type', e.target.value)}>
              <option value="">All</option>
              <option value="expense">Money out</option>
              <option value="income">Money in</option>
            </select>
          </label>
          <label className="k-field">
            <span>Category</span>
            <select className="k-input" value={params.get('category_id') ?? ''} onChange={(e) => setFilter('category_id', e.target.value)}>
              <option value="">All</option>
              <option value="none">Uncategorised</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="k-field">
            <span>From</span>
            <input className="k-input" type="date" value={params.get('start_date') ?? ''} onChange={(e) => setFilter('start_date', e.target.value)} />
          </label>
          <label className="k-field">
            <span>To</span>
            <input className="k-input" type="date" value={params.get('end_date') ?? ''} onChange={(e) => setFilter('end_date', e.target.value)} />
          </label>
        </div>
        {filtered && (
          <button
            type="button"
            className="k-link-btn"
            style={{ marginTop: 12 }}
            onClick={() => {
              setSearch('');
              setParams(new URLSearchParams(), { replace: true });
            }}
          >
            Clear filters
          </button>
        )}
      </section>

      {error && (
        <p className="k-alert k-alert-error" role="alert">
          {error}
        </p>
      )}

      <section className="k-mat" aria-label="Transactions" style={{ overflow: 'hidden' }}>
        <div className="k-card-head" style={{ padding: '18px 24px 0', marginBottom: 10 }}>
          <p style={{ margin: 0, color: 'var(--k-muted)', fontSize: 13 }} aria-live="polite">
            {rows ? `${rows.length} transaction${rows.length === 1 ? '' : 's'}${filtered ? ' match' : ''}` : 'Loading…'}
          </p>
          {rows && rows.length > 0 && (
            <p style={{ margin: 0, fontSize: 13 }}>
              <span className="k-good">In {inr(totals.income)}</span>
              <span style={{ margin: '0 8px', color: 'var(--k-faint-2)' }}>·</span>
              <span>Out {inr(totals.expense)}</span>
            </p>
          )}
        </div>
        {rows && rows.length === 0 ? (
          <div className="k-empty">
            <strong>{filtered ? 'Nothing matches those filters.' : 'No transactions yet.'}</strong>
            {filtered ? 'Try a wider date range or clear the filters.' : 'Add one, or import your bank SMS.'}
          </div>
        ) : (
          rows && <PagedTable key={query} rows={rows} onEdit={setEditing} onDelete={setDeleting} />
        )}
      </section>

      {editing && (
        <Modal title={editing === 'new' ? 'New transaction' : 'Edit transaction'} onClose={() => setEditing(null)}>
          <TransactionForm
            categories={categories}
            initial={editing === 'new' ? undefined : editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              load();
            }}
          />
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete transaction?" onClose={() => setDeleting(null)}>
          <p style={{ marginTop: 0, lineHeight: 1.55 }}>
            {deleting.description || 'This transaction'} for {inr(deleting.amount)} will be removed. This cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" className="k-btn k-btn-ghost k-press" onClick={() => setDeleting(null)}>
              Keep it
            </button>
            <button type="button" className="k-btn k-btn-danger k-press" onClick={confirmDelete}>
              Delete
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}

const PAGE = 50;

/** Shows the newest rows first and more on request. Remounts (and resets) when the filters change. */
function PagedTable({ rows, onEdit, onDelete }: { rows: Transaction[]; onEdit: (t: Transaction) => void; onDelete: (t: Transaction) => void }) {
  const [shown, setShown] = useState(PAGE);
  return (
    <>
      <TxTable rows={rows.slice(0, shown)} onEdit={onEdit} onDelete={onDelete} />
      {rows.length > shown && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 24px 18px', fontSize: 13, color: 'var(--k-muted)' }}>
          <span>
            Showing {shown} of {rows.length}
          </span>
          <button type="button" className="k-btn k-btn-ghost" onClick={() => setShown((n) => n + PAGE)}>
            Show {Math.min(PAGE, rows.length - shown)} more
          </button>
        </div>
      )}
    </>
  );
}
