/**
 * Indian market data for display only (no trading). Reads Yahoo Finance's public chart endpoint,
 * which serves delayed exchange prices. Responses are cached briefly so a busy page does not hammer it.
 */

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  dayHigh: number | null;
  dayLow: number | null;
  currency: string;
  marketTime: number | null; // unix seconds of the last trade
}

export interface ChartPoint {
  t: number; // unix seconds
  c: number; // close
}

export const INDICES: { symbol: string; name: string }[] = [
  { symbol: '^NSEI', name: 'NIFTY 50' },
  { symbol: '^BSESN', name: 'SENSEX' },
  { symbol: '^NSEBANK', name: 'NIFTY BANK' },
  { symbol: '^CNXIT', name: 'NIFTY IT' },
  { symbol: '^INDIAVIX', name: 'INDIA VIX' },
];

export const STOCKS: { symbol: string; name: string }[] = [
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank' },
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services' },
  { symbol: 'INFY.NS', name: 'Infosys' },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank' },
  { symbol: 'BHARTIARTL.NS', name: 'Bharti Airtel' },
  { symbol: 'SBIN.NS', name: 'State Bank of India' },
  { symbol: 'ITC.NS', name: 'ITC' },
  { symbol: 'LT.NS', name: 'Larsen & Toubro' },
  { symbol: 'HINDUNILVR.NS', name: 'Hindustan Unilever' },
  { symbol: 'BAJFINANCE.NS', name: 'Bajaj Finance' },
  { symbol: 'MARUTI.NS', name: 'Maruti Suzuki' },
];

const KNOWN_NAMES = new Map([...INDICES, ...STOCKS].map((s) => [s.symbol, s.name]));

export const SYMBOL_RE = /^\^?[A-Z0-9&-]{1,20}(\.(NS|BO))?$/;

/** Accepts "tatamotors", "TATAMOTORS.NS", "^NSEI". Bare tickers are treated as NSE. */
export function normaliseSymbol(input: string): string | null {
  const s = input.trim().toUpperCase();
  if (!SYMBOL_RE.test(s)) return null;
  if (s.startsWith('^') || s.includes('.')) return s;
  return `${s}.NS`;
}

export const RANGES: Record<string, string> = { '1d': '5m', '5d': '15m', '1mo': '1d', '6mo': '1d', '1y': '1wk', '5y': '1mo' };

type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

interface CacheEntry {
  at: number;
  value: unknown;
}

export class MarketService {
  private cache = new Map<string, CacheEntry>();

  constructor(
    private fetcher: Fetcher = (url, init) => fetch(url, init),
    private ttlMs = 60_000,
  ) {}

  private async cached<T>(key: string, load: () => Promise<T>): Promise<T> {
    const hit = this.cache.get(key);
    if (hit && Date.now() - hit.at < this.ttlMs) return hit.value as T;
    const value = await load();
    this.cache.set(key, { at: Date.now(), value });
    return value;
  }

  private async chartJson(symbol: string, range: string, interval: string) {
    const url =
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}` +
      `?range=${range}&interval=${interval}&includePrePost=false`;
    const res = await this.fetcher(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KoshExpenseTracker/1.0)', Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Market data request failed (${res.status}) for ${symbol}`);
    const json = (await res.json()) as any;
    const result = json?.chart?.result?.[0];
    if (!result?.meta) throw new Error(json?.chart?.error?.description || `No market data for ${symbol}`);
    return result;
  }

  async chart(symbol: string, range = '1d'): Promise<{ quote: Quote; points: ChartPoint[] }> {
    const interval = RANGES[range];
    if (!interval) throw new Error('Unsupported range');
    return this.cached(`chart:${symbol}:${range}`, async () => {
      const result = await this.chartJson(symbol, range, interval);
      const closes: (number | null)[] = result.indicators?.quote?.[0]?.close ?? [];
      const times: number[] = result.timestamp ?? [];
      const points: ChartPoint[] = [];
      times.forEach((t, i) => {
        const c = closes[i];
        if (typeof c === 'number' && Number.isFinite(c)) points.push({ t, c: Math.round(c * 100) / 100 });
      });
      return { quote: toQuote(symbol, result.meta, range === '1d'), points };
    });
  }

  async quote(symbol: string): Promise<Quote> {
    return (await this.chart(symbol, '1d')).quote;
  }

  /** Quotes for many symbols; symbols that fail are reported, not thrown. */
  async quotes(list: { symbol: string; name?: string }[]) {
    const settled = await Promise.allSettled(list.map((s) => this.quote(s.symbol)));
    const quotes: Quote[] = [];
    const errors: string[] = [];
    settled.forEach((r, i) => {
      if (r.status === 'fulfilled') quotes.push({ ...r.value, name: list[i].name ?? r.value.name });
      else errors.push(list[i].symbol);
    });
    return { quotes, errors };
  }
}

function toQuote(symbol: string, meta: any, intraday: boolean): Quote {
  const price = Number(meta.regularMarketPrice);
  // For a 1-day chart, chartPreviousClose is yesterday's close. For longer ranges use previousClose.
  const previousClose = Number(intraday ? meta.chartPreviousClose ?? meta.previousClose : meta.previousClose ?? meta.chartPreviousClose);
  const change = price - previousClose;
  return {
    symbol,
    name: KNOWN_NAMES.get(symbol) ?? meta.shortName ?? meta.longName ?? symbol,
    price: round(price),
    previousClose: round(previousClose),
    change: round(change),
    changePercent: previousClose ? round((change / previousClose) * 100) : 0,
    dayHigh: Number.isFinite(meta.regularMarketDayHigh) ? round(meta.regularMarketDayHigh) : null,
    dayLow: Number.isFinite(meta.regularMarketDayLow) ? round(meta.regularMarketDayLow) : null,
    currency: meta.currency ?? 'INR',
    marketTime: Number.isFinite(meta.regularMarketTime) ? meta.regularMarketTime : null,
  };
}

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * NSE/BSE regular session: Monday to Friday, 09:15 to 15:30 IST. Exchange holidays are not modelled,
 * so on a holiday this says "open" while prices stay flat; the UI shows the last trade time next to it.
 */
export function marketStatus(now = new Date()): { open: boolean; label: string } {
  const ist = new Date(now.getTime() + (5.5 * 60 + now.getTimezoneOffset()) * 60_000);
  const day = ist.getDay();
  const mins = ist.getHours() * 60 + ist.getMinutes();
  if (day === 0 || day === 6) return { open: false, label: 'Closed for the weekend' };
  if (mins >= 9 * 60 && mins < 9 * 60 + 15) return { open: false, label: 'Pre-open session' };
  if (mins >= 9 * 60 + 15 && mins < 15 * 60 + 30) return { open: true, label: 'Market open' };
  return { open: false, label: mins < 9 * 60 ? 'Opens at 9:15 IST' : 'Closed for the day' };
}

export const marketService = new MarketService();
