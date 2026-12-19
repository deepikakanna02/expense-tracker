import { useCallback, useEffect, useState, type FormEvent } from 'react';
import api, { errorMessage } from '../lib/api';
import { num2, signedPct } from '../lib/format';
import type { MarketOverview, Quote } from '../lib/types';
import LineChart from '../components/LineChart';
import PeriodSwitch from '../components/PeriodSwitch';
import { CloseIcon, PlusIcon } from '../components/Icons';

type Range = '1d' | '5d' | '1mo' | '6mo' | '1y' | '5y';
const RANGES: { value: Range; label: string }[] = [
  { value: '1d', label: '1D' },
  { value: '5d', label: '5D' },
  { value: '1mo', label: '1M' },
  { value: '6mo', label: '6M' },
  { value: '1y', label: '1Y' },
  { value: '5y', label: '5Y' },
];
const WATCH_KEY = 'kosh.watchlist';

const loadWatch = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(WATCH_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((s) => typeof s === 'string').slice(0, 20) : [];
  } catch {
    return [];
  }
};

function Change({ q, size = 'sm' }: { q: Quote; size?: 'sm' | 'lg' }) {
  // Prices are rounded to paise, so anything under half a paisa is "unchanged".
  const dir = Math.abs(q.change) < 0.005 ? 'flat' : q.change > 0 ? 'up' : 'down';
  return (
    <span className={`k-pill ${dir === 'up' ? 'k-pill-up' : dir === 'down' ? 'k-pill-down' : ''}`} style={size === 'lg' ? { fontSize: 13, padding: '3px 10px' } : undefined}>
      {dir !== 'flat' && <span aria-hidden="true">{dir === 'up' ? '▲' : '▼'}</span>}
      {dir === 'flat' ? 'Unchanged' : (
        <>
          <span className="k-sr">{dir}</span>
          {num2(Math.abs(q.change))} ({signedPct(q.changePercent, 2)})
        </>
      )}
    </span>
  );
}

const timeOf = (unix: number | null) =>
  unix ? new Date(unix * 1000).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }) + ' IST' : '';

const shortName = (q: Quote) => q.name.replace(/ Limited$| Ltd\.?$/i, '');

export default function Markets() {
  const [data, setData] = useState<MarketOverview | null>(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState('^NSEI');
  const [range, setRange] = useState<Range>('1d');
  const [chart, setChart] = useState<{ quote: Quote; points: { t: number; c: number }[] } | null>(null);
  const [chartError, setChartError] = useState('');
  const [watch, setWatch] = useState<string[]>(loadWatch);
  const [watchQuotes, setWatchQuotes] = useState<Quote[]>([]);
  const [newSymbol, setNewSymbol] = useState('');
  const [watchError, setWatchError] = useState('');

  const loadOverview = useCallback(async () => {
    try {
      setData((await api.get<MarketOverview>('/market/overview')).data);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Market data is unavailable right now.'));
    }
  }, []);

  useEffect(() => {
    let live = true;
    api
      .get<MarketOverview>('/market/overview')
      .then((r) => live && setData(r.data))
      .catch((err) => live && setError(errorMessage(err, 'Market data is unavailable right now.')));
    return () => {
      live = false;
    };
  }, []);

  // Refresh every minute while the market is open.
  useEffect(() => {
    if (!data?.status.open) return;
    const t = setInterval(loadOverview, 60_000);
    return () => clearInterval(t);
  }, [data?.status.open, loadOverview]);

  useEffect(() => {
    let live = true;
    api
      .get<{ quote: Quote; points: { t: number; c: number }[] }>(`/market/chart/${encodeURIComponent(selected)}?range=${range}`)
      .then((r) => {
        if (!live) return;
        setChart(r.data);
        setChartError('');
      })
      .catch((err) => live && setChartError(errorMessage(err, 'Chart unavailable.')));
    return () => {
      live = false;
    };
  }, [selected, range, data?.fetchedAt]);

  useEffect(() => {
    localStorage.setItem(WATCH_KEY, JSON.stringify(watch));
    if (!watch.length) return;
    api
      .get<{ quotes: Quote[]; unavailable: string[] }>(`/market/quotes?symbols=${watch.map(encodeURIComponent).join(',')}`)
      .then((r) => setWatchQuotes(r.data.quotes))
      .catch(() => {});
  }, [watch, data?.fetchedAt]);

  const addSymbol = async (e: FormEvent) => {
    e.preventDefault();
    const s = newSymbol.trim().toUpperCase();
    if (!s) return;
    setWatchError('');
    try {
      const r = await api.get<{ quotes: Quote[]; unavailable: string[] }>(`/market/quotes?symbols=${encodeURIComponent(s)}`);
      if (!r.data.quotes.length) return setWatchError(`Couldn't find ${s} on NSE. Try the exact NSE symbol, like TATAMOTORS.`);
      const sym = r.data.quotes[0].symbol;
      if (!watch.includes(sym)) setWatch((w) => [...w, sym]);
      setNewSymbol('');
    } catch (err) {
      setWatchError(errorMessage(err));
    }
  };

  const points = chart?.points ?? [];
  const isIntraday = range === '1d' || range === '5d';
  const fmtX = (t: number) => {
    const d = new Date(t * 1000);
    return isIntraday
      ? d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata', ...(range === '5d' ? { weekday: 'short' } : {}) })
      : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(range === '5y' || range === '1y' ? { year: '2-digit' } : {}), timeZone: 'Asia/Kolkata' });
  };
  const up = points.length > 1 ? points[points.length - 1].c >= (range === '1d' && chart ? chart.quote.previousClose : points[0].c) : true;
  const lineColor = up ? 'var(--k-up)' : 'var(--k-down)';

  // Quotes for symbols removed from the watchlist can linger until the next fetch, so filter them out.
  const myQuotes = watchQuotes.filter((q) => watch.includes(q.symbol));
  const allQuotes = [...(data?.indices ?? []), ...(data?.stocks ?? []), ...myQuotes];
  const selectedQuote = chart?.quote ?? allQuotes.find((q) => q.symbol === selected);

  return (
    <main className="k-main" id="main">
      <div className="k-head">
        <div>
          <p className="k-eyebrow">Plan · Indian markets</p>
          <h1 className="k-h1">
            Markets <span className="k-it">today</span>
          </h1>
          <p className="k-lead" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {data && (
              <span className={`k-pill ${data.status.open ? 'k-pill-up' : ''}`}>
                <span aria-hidden="true">●</span> {data.status.label}
              </span>
            )}
            <span>For information only: prices are delayed and you can't trade here.</span>
          </p>
        </div>
        <div className="k-glass k-rf k-cap k-toolbar">
          <span style={{ padding: '0 8px', fontSize: 12, color: 'var(--k-muted)' }}>
            {data ? `Updated ${new Date(data.fetchedAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}` : ''}
          </span>
          <button type="button" className="k-btn k-btn-ghost k-press" onClick={loadOverview}>
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="k-alert k-alert-error" role="alert">
          <span>
            {error} The backend reads delayed prices from Yahoo Finance; if your server can't reach it, this page stays empty.
          </span>
        </div>
      )}

      {data && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }} role="list" aria-label="Indices">
          {data.indices.map((q) => (
            <button
              key={q.symbol}
              type="button"
              role="listitem"
              className="k-mat k-press"
              aria-pressed={selected === q.symbol}
              onClick={() => setSelected(q.symbol)}
              style={{
                border: 0,
                textAlign: 'left',
                padding: '14px 16px',
                outline: selected === q.symbol ? '1.5px solid var(--k-c1)' : undefined,
              }}
            >
              <p style={{ margin: 0, fontSize: 12, letterSpacing: '.04em', color: 'var(--k-muted)' }}>{q.name}</p>
              <p className="k-serif" style={{ margin: '4px 0 6px', fontSize: 24 }}>
                {num2(q.price)}
              </p>
              <Change q={q} />
            </button>
          ))}
        </div>
      )}

      <section className="k-mat k-card" aria-labelledby="chart-h">
        <div className="k-card-head">
          <div>
            <h2 id="chart-h" className="k-h2">
              {selectedQuote ? shortName(selectedQuote) : selected}
            </h2>
            {selectedQuote && (
              <p style={{ margin: '6px 0 0', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="k-serif" style={{ fontSize: 30 }}>
                  {selectedQuote.currency === 'INR' && !selected.startsWith('^') ? '₹' : ''}
                  {num2(selectedQuote.price)}
                </span>
                <Change q={selectedQuote} size="lg" />
                <span style={{ fontSize: 12, color: 'var(--k-muted)' }}>
                  {selectedQuote.dayLow !== null && selectedQuote.dayHigh !== null && `Day range ${num2(selectedQuote.dayLow)} – ${num2(selectedQuote.dayHigh)} · `}
                  {timeOf(selectedQuote.marketTime)}
                </span>
              </p>
            )}
          </div>
          <PeriodSwitch label="Chart range" options={RANGES} value={range} onChange={setRange} />
        </div>
        {chartError && <p className="k-alert k-alert-error">{chartError}</p>}
        {points.length > 1 ? (
          <LineChart
            key={`${selected}-${range}`}
            xs={points.map((p) => p.t)}
            series={[{ key: 'price', label: 'Price', color: lineColor, values: points.map((p) => p.c), area: true }]}
            target={range === '1d' && chart ? { value: chart.quote.previousClose, label: `Prev. close ${num2(chart.quote.previousClose)}`, color: 'var(--k-faint)' } : undefined}
            formatX={fmtX}
            formatY={num2}
            formatYAxis={(v) => Math.round(v).toLocaleString('en-IN')}
            height={280}
            ariaLabel={`${selectedQuote?.name ?? selected} price over ${RANGES.find((r) => r.value === range)?.label}: from ${num2(points[0].c)} to ${num2(points[points.length - 1].c)}.`}
            tooltip={(k) => (
              <>
                <p className="k-tip-title">{fmtX(points[k].t)}</p>
                <p>
                  <span>Price</span>
                  <span>{num2(points[k].c)}</span>
                </p>
              </>
            )}
          />
        ) : (
          !chartError && <div className="k-empty">{chart ? 'No trades in this range yet.' : 'Loading chart…'}</div>
        )}
      </section>

      {data && (
        <div className="k-row">
          {[
            { title: 'Top gainers', list: data.gainers },
            { title: 'Top losers', list: data.losers },
          ].map(({ title, list }) => (
            <section key={title} className="k-mat k-card" style={{ flex: '1 1 260px', minWidth: 0 }} aria-label={title}>
              <h2 className="k-h2" style={{ fontSize: 20, marginBottom: 12 }}>
                {title}
              </h2>
              {list.length === 0 ? (
                <p className="k-answer-meta">None among the stocks Kosh follows.</p>
              ) : (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {list.map((q) => (
                    <li key={q.symbol} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                      <button type="button" className="k-link-btn" style={{ textAlign: 'left' }} onClick={() => setSelected(q.symbol)}>
                        {shortName(q)}
                      </button>
                      <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        ₹{num2(q.price)} <Change q={q} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      <section className="k-mat" style={{ overflow: 'hidden' }} aria-labelledby="stocks-h">
        <div className="k-card-head" style={{ padding: '20px 24px 0', marginBottom: 12 }}>
          <h2 id="stocks-h" className="k-h2">
            Large caps and your watchlist
          </h2>
          <form onSubmit={addSymbol} style={{ display: 'flex', gap: 6 }}>
            <label htmlFor="add-sym" className="k-sr">
              Add an NSE symbol to your watchlist
            </label>
            <input id="add-sym" className="k-input" style={{ width: 170, minHeight: 34 }} value={newSymbol} onChange={(e) => setNewSymbol(e.target.value)} placeholder="NSE symbol, e.g. ZOMATO" maxLength={20} />
            <button type="submit" className="k-btn k-btn-ghost k-btn-sm k-press">
              <PlusIcon /> Watch
            </button>
          </form>
        </div>
        {watchError && (
          <p className="k-alert k-alert-error" style={{ margin: '0 24px 12px' }}>
            {watchError}
          </p>
        )}
        <div className="k-table-wrap">
          <table className="k-table" style={{ minWidth: 620 }}>
            <thead>
              <tr>
                <th scope="col">Company</th>
                <th scope="col" className="k-num">
                  Price
                </th>
                <th scope="col" className="k-num">
                  Change
                </th>
                <th scope="col" className="k-num">
                  Day range
                </th>
                <th scope="col">
                  <span className="k-sr">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {[...myQuotes.map((q) => ({ q, mine: true })), ...(data?.stocks ?? []).filter((s) => !watch.includes(s.symbol)).map((q) => ({ q, mine: false }))].map(({ q, mine }) => (
                <tr key={q.symbol}>
                  <th scope="row">
                    <button type="button" className="k-link-btn" style={{ textDecoration: 'none', color: 'var(--k-ink)', fontWeight: 500 }} onClick={() => setSelected(q.symbol)}>
                      {shortName(q)}
                    </button>{' '}
                    <span style={{ color: 'var(--k-faint)', fontSize: 12 }}>{q.symbol.replace('.NS', '')}</span> {mine && <span className="k-pill k-pill-maroon">Watching</span>}
                  </th>
                  <td className="k-num">₹{num2(q.price)}</td>
                  <td className="k-num">
                    <Change q={q} />
                  </td>
                  <td className="k-num" style={{ color: 'var(--k-muted)' }}>
                    {q.dayLow !== null && q.dayHigh !== null ? `${num2(q.dayLow)} – ${num2(q.dayHigh)}` : '—'}
                  </td>
                  <td>
                    {mine && (
                      <span className="k-row-actions">
                        <button type="button" className="k-icon-btn" aria-label={`Stop watching ${q.name}`} onClick={() => setWatch((w) => w.filter((s) => s !== q.symbol))}>
                          <CloseIcon width={14} height={14} />
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ margin: 0, padding: '12px 24px 18px', fontSize: 12, color: 'var(--k-muted)', lineHeight: 1.5 }}>
          Source: {data?.source ?? 'Yahoo Finance (delayed)'}. NSE and BSE prices can be up to 15 minutes old. Exchange holidays are not shown in the
          open/closed label. Kosh does not offer trading and this is not investment advice.
        </p>
      </section>
    </main>
  );
}
