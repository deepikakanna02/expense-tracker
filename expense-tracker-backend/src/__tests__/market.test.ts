import { describe, expect, it, vi } from 'vitest';
import { MarketService, marketStatus, normaliseSymbol } from '../services/market';

const chartResponse = (symbol: string, price: number, prev: number) => ({
  chart: {
    result: [
      {
        meta: { symbol, regularMarketPrice: price, chartPreviousClose: prev, regularMarketDayHigh: price + 10, regularMarketDayLow: prev - 10, currency: 'INR', regularMarketTime: 1797500000 },
        timestamp: [1797490000, 1797490300, 1797490600],
        indicators: { quote: [{ close: [prev + 1, null, price] }] },
      },
    ],
    error: null,
  },
});

const okFetch = (price = 25391.44, prev = 25000) =>
  vi.fn(async (url: string) => {
    const symbol = decodeURIComponent(url.split('/chart/')[1].split('?')[0]);
    return new Response(JSON.stringify(chartResponse(symbol, price, prev)), { status: 200 });
  });

describe('MarketService', () => {
  it('builds a quote and drops empty points', async () => {
    const svc = new MarketService(okFetch());
    const { quote, points } = await svc.chart('^NSEI', '1d');
    expect(quote).toMatchObject({ name: 'NIFTY 50', price: 25391.44, previousClose: 25000, change: 391.44, changePercent: 1.57 });
    expect(points).toEqual([{ t: 1797490000, c: 25001 }, { t: 1797490600, c: 25391.44 }]);
  });

  it('caches responses', async () => {
    const f = okFetch();
    const svc = new MarketService(f);
    await svc.quote('TCS.NS');
    await svc.quote('TCS.NS');
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('reports failing symbols instead of throwing', async () => {
    const f = vi.fn(async (url: string) =>
      url.includes('BAD') ? new Response('{}', { status: 404 }) : new Response(JSON.stringify(chartResponse('TCS.NS', 10, 9)), { status: 200 }),
    );
    const svc = new MarketService(f);
    const r = await svc.quotes([{ symbol: 'TCS.NS' }, { symbol: 'BAD.NS' }]);
    expect(r.quotes).toHaveLength(1);
    expect(r.errors).toEqual(['BAD.NS']);
  });
});

describe('normaliseSymbol', () => {
  it('treats bare tickers as NSE and rejects junk', () => {
    expect(normaliseSymbol('tatamotors')).toBe('TATAMOTORS.NS');
    expect(normaliseSymbol('^NSEI')).toBe('^NSEI');
    expect(normaliseSymbol('500325.BO')).toBe('500325.BO');
    expect(normaliseSymbol('../etc/passwd')).toBeNull();
  });
});

describe('marketStatus', () => {
  // Times given in UTC; IST is UTC+5:30.
  it.each([
    ['2026-12-17T05:00:00Z', true, 'Market open'], // Thu 10:30 IST
    ['2026-12-17T03:35:00Z', false, 'Pre-open session'], // 09:05 IST
    ['2026-12-17T10:30:00Z', false, 'Closed for the day'], // 16:00 IST
    ['2026-12-19T05:00:00Z', false, 'Closed for the weekend'], // Saturday
  ])('%s', (iso, open, label) => {
    expect(marketStatus(new Date(iso))).toEqual({ open, label });
  });
});
