import { Request, Response } from 'express';
import { INDICES, RANGES, STOCKS, marketService, marketStatus, normaliseSymbol } from '../services/market';
import { HttpError, badRequest } from '../utils/validate';

const unavailable = (err: unknown) =>
  new HttpError(503, `Market data is unavailable right now. ${err instanceof Error ? err.message : ''}`.trim());

export const getOverview = async (_req: Request, res: Response) => {
  const [indices, stocks] = await Promise.all([marketService.quotes(INDICES), marketService.quotes(STOCKS)]);
  if (indices.quotes.length === 0 && stocks.quotes.length === 0) throw unavailable(null);
  const movers = [...stocks.quotes].sort((a, b) => b.changePercent - a.changePercent);
  res.json({
    success: true,
    data: {
      status: marketStatus(),
      indices: indices.quotes,
      stocks: stocks.quotes,
      gainers: movers.filter((q) => q.changePercent > 0).slice(0, 4),
      losers: movers.filter((q) => q.changePercent < 0).reverse().slice(0, 4),
      unavailable: [...indices.errors, ...stocks.errors],
      source: 'Yahoo Finance (delayed)',
      fetchedAt: new Date().toISOString(),
    },
  });
};

export const getChart = async (req: Request, res: Response) => {
  const symbol = normaliseSymbol(String(req.params.symbol ?? ''));
  if (!symbol) throw badRequest('Unknown symbol');
  const range = String(req.query.range ?? '1d');
  if (!RANGES[range]) throw badRequest('Range must be one of ' + Object.keys(RANGES).join(', '));
  try {
    res.json({ success: true, data: await marketService.chart(symbol, range) });
  } catch (err) {
    throw unavailable(err);
  }
};

/** Quotes for a user's watchlist, e.g. ?symbols=TATAMOTORS,ZOMATO */
export const getQuotes = async (req: Request, res: Response) => {
  const raw = String(req.query.symbols ?? '').split(',').filter(Boolean).slice(0, 20);
  const symbols = raw.map(normaliseSymbol);
  if (symbols.some((s) => !s)) throw badRequest('One of the symbols is not valid');
  const { quotes, errors } = await marketService.quotes(symbols.map((s) => ({ symbol: s! })));
  res.json({ success: true, data: { quotes, unavailable: errors } });
};
