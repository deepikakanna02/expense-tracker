import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../lib/api';
import { inr2, shortDate } from '../lib/format';
import type { Category, ParsedSms, TxType } from '../lib/types';

const EXAMPLE = `Rs.486.00 debited from A/c XX1234 on 16-12-26 to VPA swiggy@icici UPI Ref No 634512345678

INR 40,000.00 credited to your A/c XX1234 on 15/12/2026 by NEFT from ACME TECHNOLOGIES SALARY

Spent INR 2,199.00 on HDFC Bank Credit Card xx5678 at AMAZON on 2026-12-11. Avl Limit: INR 1,45,000.00

123456 is your OTP for a transaction of Rs 500. Do not share it.`;

interface Row extends ParsedSms {
  include: boolean;
}

export default function SmsImport() {
  const [text, setText] = useState('');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [skipped, setSkipped] = useState<{ raw: string; reason: string }[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ created: number; duplicates: number } | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [showToken, setShowToken] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.get<Category[]>('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const preview = async () => {
    setBusy(true);
    setError('');
    setDone(null);
    try {
      const r = await api.post<{ parsed: ParsedSms[]; skipped: { raw: string; reason: string }[] }>('/sms/parse', { text });
      setRows(r.data.parsed.map((p) => ({ ...p, include: !p.alreadyImported })));
      setSkipped(r.data.skipped);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const update = (i: number, patch: Partial<Row>) => setRows((rs) => rs?.map((r, k) => (k === i ? { ...r, ...patch } : r)) ?? null);

  const importSelected = async () => {
    if (!rows) return;
    const items = rows.filter((r) => r.include);
    if (!items.length) return;
    setBusy(true);
    setError('');
    try {
      const r = await api.post<{ created: number; duplicates: number }>('/sms/import', { items });
      setDone(r.data);
      setRows(null);
      setSkipped([]);
      setText('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const revealToken = async () => {
    try {
      setToken((await api.get<{ token: string }>('/sms/token')).data.token);
      setShowToken(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const rotate = async () => {
    if (!window.confirm('Make a new link? The old one stops working immediately.')) return;
    try {
      setToken((await api.post<{ token: string }>('/sms/token/rotate')).data.token);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const base = (api.defaults.baseURL ?? '').replace(/\/$/, '');
  const webhook = token ? `${base.startsWith('http') ? base : window.location.origin + base}/sms/webhook/${token}` : '';
  const isLocal = /localhost|127\.0\.0\.1/.test(webhook);
  const selectedCount = rows?.filter((r) => r.include).length ?? 0;

  return (
    <main className="k-main" id="main">
      <div className="k-head">
        <div>
          <p className="k-eyebrow">Add money automatically</p>
          <h1 className="k-h1">
            Import from <span className="k-it">bank SMS</span>
          </h1>
          <p className="k-lead">
            Paste the alerts your bank, card and UPI apps send you. Kosh finds the amount, direction, date and merchant, suggests a category, and skips
            OTPs, reminders and failed payments. Nothing is saved until you confirm.
          </p>
        </div>
      </div>

      {done && (
        <p className="k-alert k-alert-ok" role="status">
          Imported {done.created} transaction{done.created === 1 ? '' : 's'}
          {done.duplicates > 0 && `, skipped ${done.duplicates} already imported`}. <Link to="/app/transactions">See them</Link>
        </p>
      )}
      {error && (
        <p className="k-alert k-alert-error" role="alert">
          {error}
        </p>
      )}

      <section className="k-mat k-card" aria-labelledby="paste-h">
        <div className="k-card-head">
          <h2 id="paste-h" className="k-h2">
            1. Paste your messages
          </h2>
          <button type="button" className="k-link-btn" onClick={() => setText(EXAMPLE)}>
            Try an example
          </button>
        </div>
        <label htmlFor="sms-text" className="k-sr">
          SMS messages, separated by a blank line
        </label>
        <textarea
          id="sms-text"
          className="k-input"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste one or more SMS. Leave a blank line between messages."
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, gap: 12, flexWrap: 'wrap' }}>
          <small style={{ color: 'var(--k-muted)' }}>On Android, long-press a message, tap Copy, then paste here. Up to 200 at a time.</small>
          <button type="button" className="k-btn k-btn-primary k-press" onClick={preview} disabled={busy || !text.trim()}>
            {busy && !rows ? 'Reading…' : 'Find transactions'}
          </button>
        </div>
      </section>

      {rows && (
        <section className="k-mat" aria-labelledby="review-h" style={{ overflow: 'hidden' }}>
          <div className="k-card-head" style={{ padding: '20px 24px 0', marginBottom: 12 }}>
            <h2 id="review-h" className="k-h2">
              2. Check and import
            </h2>
            <span style={{ fontSize: 13, color: 'var(--k-muted)' }}>
              Found {rows.length}, skipped {skipped.length}
            </span>
          </div>
          {rows.length === 0 ? (
            <p className="k-empty">No transactions found in those messages.</p>
          ) : (
            <div className="k-table-wrap">
              <table className="k-table" style={{ minWidth: 760 }}>
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="k-sr">Import</span>
                    </th>
                    <th scope="col">Merchant</th>
                    <th scope="col">Type</th>
                    <th scope="col">Category</th>
                    <th scope="col">Date</th>
                    <th scope="col" className="k-num">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.externalRef} style={{ opacity: r.include ? 1 : 0.5 }}>
                      <td>
                        <input
                          type="checkbox"
                          checked={r.include}
                          aria-label={`Import ${r.description}, ${inr2(r.amount)}`}
                          onChange={(e) => update(i, { include: e.target.checked })}
                          style={{ width: 16, height: 16, accentColor: 'var(--k-c1)' }}
                        />
                      </td>
                      <th scope="row" title={r.raw}>
                        <input
                          className="k-input"
                          style={{ minHeight: 32, padding: '4px 10px' }}
                          value={r.description}
                          aria-label="Merchant or note"
                          onChange={(e) => update(i, { description: e.target.value })}
                        />
                        {r.alreadyImported && <span className="k-pill" style={{ marginTop: 4 }}>Already imported</span>}
                        {r.confidence === 'medium' && !r.alreadyImported && (
                          <span className="k-pill k-pill-gold" style={{ marginTop: 4 }}>
                            Check this one
                          </span>
                        )}
                      </th>
                      <td>
                        <select
                          className="k-input"
                          style={{ minHeight: 32, padding: '4px 8px' }}
                          value={r.type}
                          aria-label="Type"
                          onChange={(e) => update(i, { type: e.target.value as TxType })}
                        >
                          <option value="expense">Out</option>
                          <option value="income">In</option>
                        </select>
                      </td>
                      <td>
                        <select
                          className="k-input"
                          style={{ minHeight: 32, padding: '4px 8px' }}
                          value={r.categoryId ?? ''}
                          aria-label="Category"
                          onChange={(e) => update(i, { categoryId: e.target.value ? Number(e.target.value) : null })}
                        >
                          <option value="">Uncategorised</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{shortDate(r.date)}</td>
                      <td className="k-num" style={{ color: r.type === 'income' ? 'var(--k-up)' : undefined }}>
                        {r.type === 'income' ? '+' : '−'}
                        {inr2(r.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {skipped.length > 0 && (
            <details style={{ padding: '12px 24px 0' }}>
              <summary style={{ cursor: 'pointer', fontSize: 13, color: 'var(--k-ink-3)' }}>
                {skipped.length} message{skipped.length === 1 ? '' : 's'} skipped
              </summary>
              <ul style={{ margin: '10px 0 0', paddingLeft: 18, fontSize: 12.5, color: 'var(--k-muted)', lineHeight: 1.6 }}>
                {skipped.map((s, i) => (
                  <li key={i}>
                    <strong style={{ color: 'var(--k-ink-2)' }}>{s.reason}:</strong> {s.raw.slice(0, 120)}
                    {s.raw.length > 120 ? '…' : ''}
                  </li>
                ))}
              </ul>
            </details>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 24px 20px' }}>
            <button
              type="button"
              className="k-btn k-btn-ghost k-press"
              onClick={() => {
                setRows(null);
                setSkipped([]);
              }}
            >
              Cancel
            </button>
            <button type="button" className="k-btn k-btn-primary k-press" onClick={importSelected} disabled={busy || selectedCount === 0}>
              {busy ? 'Importing…' : `Import ${selectedCount}`}
            </button>
          </div>
        </section>
      )}

      <div className="k-row">
        <section className="k-mat k-card" aria-labelledby="auto-h" style={{ flex: '2 1 380px', minWidth: 0 }}>
          <h2 id="auto-h" className="k-h2" style={{ marginBottom: 6 }}>
            Automatic import on Android
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: 13.5, lineHeight: 1.6, color: 'var(--k-ink-2)' }}>
            A website can't read your SMS, but an SMS-forwarding app on your Android phone can send bank alerts to your private Kosh link as they arrive.
            Kosh then files them for you, without duplicates.
          </p>
          <ol style={{ margin: '0 0 16px', paddingLeft: 18, fontSize: 13.5, lineHeight: 1.7, color: 'var(--k-ink-2)' }}>
            <li>Install an SMS forwarder that can send to a webhook (search the Play Store for "SMS forwarder webhook").</li>
            <li>Add a rule for your bank's sender IDs only (for example HDFCBK, ICICIB, SBIINB), not all messages.</li>
            <li>
              Set the webhook to your link below, method <code>POST</code>, body <code>{'{"text": "%message%"}'}</code> or plain text.
            </li>
          </ol>
          {!showToken ? (
            <button type="button" className="k-btn k-btn-ghost k-press" onClick={revealToken}>
              Show my private link
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <label htmlFor="hook" className="k-sr">
                  Your private webhook link
                </label>
                <input id="hook" className="k-input" readOnly value={webhook} onFocus={(e) => e.target.select()} style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12 }} />
                <button
                  type="button"
                  className="k-btn k-btn-ghost k-press"
                  onClick={async () => {
                    await navigator.clipboard?.writeText(webhook);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <small style={{ color: 'var(--k-muted)', lineHeight: 1.5 }}>
                Anyone with this link can add transactions to your account, so keep it private.{' '}
                <button type="button" className="k-link-btn" onClick={rotate}>
                  Make a new link
                </button>
              </small>
              {isLocal && (
                <p className="k-alert k-alert-info" style={{ margin: 0 }}>
                  This link points at localhost, which your phone can't reach. It works once the backend is deployed to a public address.
                </p>
              )}
            </div>
          )}
        </section>

        <section className="k-mat k-card" aria-labelledby="priv-h" style={{ flex: '1 1 260px', minWidth: 0 }}>
          <h2 id="priv-h" className="k-h2" style={{ marginBottom: 10 }}>
            Good to know
          </h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.65, color: 'var(--k-ink-2)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>Kosh stores the amount, date, merchant and category, not the full message.</li>
            <li>The same message imported twice is only saved once.</li>
            <li>iPhones don't let any app read SMS. On iOS, copy messages and paste them here.</li>
            <li>OTPs, bill reminders, payment requests, failed and future payments are never imported.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
