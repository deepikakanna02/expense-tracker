import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../lib/api';
import { firstName, useAuth } from '../lib/auth';
import { greeting, inr, monthYear, pct, signedPct } from '../lib/format';
import type { Category, CashFlowBucket, DashboardData } from '../lib/types';
import AskKosh from '../components/AskKosh';
import CashFlowChart from '../components/CashFlowChart';
import CategoryBars from '../components/CategoryBars';
import Modal from '../components/Modal';
import PeriodSwitch from '../components/PeriodSwitch';
import TransactionForm from '../components/TransactionForm';
import TxTable from '../components/TxTable';

type Months = 1 | 6 | 12;
const PERIODS: { value: Months; label: string }[] = [
  { value: 1, label: '1M' },
  { value: 6, label: '6M' },
  { value: 12, label: '1Y' },
];
const PERIOD_WORD: Record<Months, string> = { 1: 'this month', 6: 'last 6 months', 12: 'last 12 months' };
const PREV_WORD: Record<Months, string> = { 1: 'last month', 6: 'previous 6 months', 12: 'previous year' };
const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function Change({ now, before, goodWhenUp, word }: { now: number; before: number; goodWhenUp: boolean; word: string }) {
  if (!before) return <p className="k-kpi-note">Nothing to compare with {word}</p>;
  const change = ((now - before) / Math.abs(before)) * 100;
  if (Math.abs(change) < 0.05) return <p className="k-kpi-note">No change vs {word}</p>;
  const good = change > 0 === goodWhenUp;
  return (
    <p className="k-kpi-note">
      <span className={good ? 'k-good' : 'k-bad'}>{signedPct(change)}</span> vs {word}
    </p>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [months, setMonths] = useState<Months>(6);
  const [data, setData] = useState<DashboardData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let live = true;
    Promise.all([api.get<DashboardData>(`/dashboard?months=${months}`), api.get<Category[]>('/categories')])
      .then(([d, c]) => {
        if (!live) return;
        setData(d.data);
        setCategories(c.data);
        setError('');
      })
      .catch((err) => live && setError(errorMessage(err)));
    return () => {
      live = false;
    };
  }, [months, version]);

  const longLabel = (b: CashFlowBucket) => (b.key.startsWith('w') ? b.label : `${LONG_MONTHS[Number(b.key.slice(5, 7)) - 1]} ${b.key.slice(0, 4)}`);
  const p = data?.period;

  return (
    <>
      <main className="k-main" id="main">
        <div className="k-head">
          <div>
            <p className="k-eyebrow">Overview · {monthYear()}</p>
            <h1 className="k-h1">
              {greeting()}, <span className="k-it">{firstName(user) || 'there'}</span>
            </h1>
          </div>
          <div className="k-glass k-rf k-cap k-toolbar">
            <PeriodSwitch label="Period" options={PERIODS} value={months} onChange={setMonths} />
            <span aria-hidden="true" className="k-divider-v" />
            <button type="button" className="k-btn k-btn-primary k-press" onClick={() => setAdding(true)}>
              New transaction
            </button>
          </div>
        </div>

        {error && (
          <p className="k-alert k-alert-error" role="alert">
            {error}{' '}
            <button type="button" className="k-link-btn" onClick={() => setVersion((v) => v + 1)}>
              Try again
            </button>
          </p>
        )}

        {data && data.transactionCount === 0 && (
          <div className="k-mat k-card k-empty">
            <strong>Let's add your first rupee.</strong>
            Add a transaction, or paste your bank SMS and Kosh will fill this in for you.
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 14 }}>
              <button type="button" className="k-btn k-btn-primary k-press" onClick={() => setAdding(true)}>
                Add a transaction
              </button>
              <Link to="/app/import" className="k-btn k-btn-ghost k-press">
                Import from SMS
              </Link>
            </div>
          </div>
        )}

        <div className="k-mat k-kpis" aria-busy={!data}>
          <div className="k-kpi">
            <p className="k-kpi-label">Net, {PERIOD_WORD[months]}</p>
            <p className="k-kpi-value">{p ? inr(p.net) : '—'}</p>
            {p && data && <Change now={p.net} before={data.previous.net} goodWhenUp word={PREV_WORD[months]} />}
          </div>
          <div className="k-kpi">
            <p className="k-kpi-label">Income</p>
            <p className="k-kpi-value">{p ? inr(p.income) : '—'}</p>
            {p && data && <Change now={p.income} before={data.previous.income} goodWhenUp word={PREV_WORD[months]} />}
          </div>
          <div className="k-kpi">
            <p className="k-kpi-label">Spent</p>
            <p className="k-kpi-value">{p ? inr(p.expense) : '—'}</p>
            {p && data && <Change now={p.expense} before={data.previous.expense} goodWhenUp={false} word={PREV_WORD[months]} />}
          </div>
          <div className="k-kpi">
            <p className="k-kpi-label">Savings rate</p>
            <p className="k-kpi-value">{p?.savingsRate != null ? pct(p.savingsRate) : '—'}</p>
            <p className="k-kpi-note">
              {data && data.averages.income > 0
                ? `${data.averages.monthsCounted}-month avg ${pct((data.averages.income - data.averages.expense) / data.averages.income)}`
                : 'Add income to see it'}
            </p>
          </div>
        </div>

        <section className="k-mat k-card" aria-labelledby="cf">
          <div className="k-card-head" style={{ marginBottom: 20 }}>
            <h2 id="cf" className="k-h2">
              Cash flow
            </h2>
            <span className="k-legend" aria-hidden="true">
              <span>
                <span className="k-dot" style={{ background: 'var(--k-c2)' }} />
                Income
              </span>
              <span>
                <span className="k-dot" style={{ background: 'var(--k-c1)' }} />
                Spent
              </span>
            </span>
          </div>
          {data ? <CashFlowChart key={months} data={data.cashFlow} longLabel={longLabel} /> : <div style={{ height: 228 }} />}
        </section>

        <div className="k-row">
          <section className="k-mat k-card" aria-labelledby="cat" style={{ flex: '1 1 280px', minWidth: 0 }}>
            <div className="k-card-head">
              <h2 id="cat" className="k-h2">
                Spending by category
              </h2>
              <Link to="/app/categories" style={{ fontSize: 13, color: 'var(--k-ink-3)' }}>
                View all
              </Link>
            </div>
            {data && data.categoryBreakdown.length > 0 ? (
              <CategoryBars
                items={data.categoryBreakdown}
                linkTo={(c) => `/app/transactions?category_id=${c.id ?? 'none'}&start_date=${data.range.start}&end_date=${data.range.end}`}
              />
            ) : (
              <p className="k-empty">No spending {PERIOD_WORD[months]} yet.</p>
            )}
          </section>

          <section className="k-mat" aria-labelledby="tx" style={{ flex: '2 1 420px', minWidth: 0, overflow: 'hidden' }}>
            <div className="k-card-head" style={{ padding: '20px 24px 0', marginBottom: 12 }}>
              <h2 id="tx" className="k-h2">
                Recent transactions
              </h2>
              <Link to="/app/transactions" style={{ fontSize: 13, color: 'var(--k-ink-3)' }}>
                View all
              </Link>
            </div>
            {data && data.recent.length > 0 ? <TxTable rows={data.recent} compact /> : <p className="k-empty">Nothing here yet.</p>}
          </section>
        </div>
      </main>

      <AskKosh refreshKey={version} />

      {adding && (
        <Modal title="New transaction" onClose={() => setAdding(false)}>
          <TransactionForm
            categories={categories}
            onCancel={() => setAdding(false)}
            onSaved={() => {
              setAdding(false);
              setVersion((v) => v + 1);
            }}
          />
        </Modal>
      )}
    </>
  );
}
