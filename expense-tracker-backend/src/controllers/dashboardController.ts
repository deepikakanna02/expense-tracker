import { Request, Response } from 'express';
import { all, get } from '../config/db';
import { userIdOf } from '../middleware/authMiddleware';
import { periodBuckets, previousRange } from '../services/periods';
import { isoDate } from '../utils/validate';

interface Sums {
  income: number;
  expense: number;
}

const sumRange = async (userId: number, start: string, end: string): Promise<Sums> => {
  const row = await get<{ income: number | null; expense: number | null }>(
    `SELECT SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
            SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
       FROM transactions WHERE user_id = ? AND date BETWEEN ? AND ?`,
    [userId, start, end],
  );
  return { income: row?.income ?? 0, expense: row?.expense ?? 0 };
};

const withRate = (s: Sums) => ({
  ...s,
  net: s.income - s.expense,
  savingsRate: s.income > 0 ? (s.income - s.expense) / s.income : null,
});

/** Average monthly income and spending over the last 6 months that have any transactions. */
/**
 * Average monthly income and spending over the last six complete months. The current month is left out
 * because a half-finished month drags both averages down (and a brand-new user has nothing else).
 */
export const monthlyAverages = async (userId: number, now = new Date()) => {
  const start = isoDate(new Date(now.getFullYear(), now.getMonth() - 6, 1));
  const end = isoDate(new Date(now.getFullYear(), now.getMonth(), 0));
  const rows = await all<{ month: string; income: number; expense: number }>(
    `SELECT substr(date, 1, 7) AS month,
            SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
            SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
       FROM transactions WHERE user_id = ? AND date >= ? AND date <= ?
      GROUP BY month`,
    [userId, start, end],
  );
  const n = rows.length;
  return {
    monthsCounted: n,
    income: n ? rows.reduce((a, r) => a + r.income, 0) / n : 0,
    expense: n ? rows.reduce((a, r) => a + r.expense, 0) / n : 0,
  };
};

export const getDashboard = async (req: Request, res: Response) => {
  const userId = userIdOf(res);
  const months = ([1, 6, 12] as const).find((m) => m === Number(req.query.months)) ?? 6;
  const now = new Date();
  const buckets = periodBuckets(months, now);
  const start = buckets[0].start;
  const end = buckets[buckets.length - 1].end;

  const daily = await all<{ date: string; income: number; expense: number }>(
    `SELECT date,
            SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
            SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
       FROM transactions WHERE user_id = ? AND date BETWEEN ? AND ?
      GROUP BY date`,
    [userId, start, end],
  );
  const cashFlow = buckets.map((b) => {
    const inB = daily.filter((d) => d.date >= b.start && d.date <= b.end);
    return {
      ...b,
      income: inB.reduce((a, d) => a + d.income, 0),
      expense: inB.reduce((a, d) => a + d.expense, 0),
    };
  });

  const period = withRate({
    income: cashFlow.reduce((a, b) => a + b.income, 0),
    expense: cashFlow.reduce((a, b) => a + b.expense, 0),
  });
  const prev = previousRange(months, now);
  const previous = withRate(await sumRange(userId, prev.start, prev.end));

  const categoryBreakdown = await all<{ id: number | null; name: string; total: number }>(
    `SELECT c.id, COALESCE(c.name, 'Uncategorised') AS name, SUM(t.amount) AS total
       FROM transactions t LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ? AND t.type = 'expense' AND t.date BETWEEN ? AND ?
      GROUP BY c.id ORDER BY total DESC`,
    [userId, start, end],
  );

  // All-time totals and the transaction count in one pass over the index.
  const totals = await get<{ n: number; income: number | null; expense: number | null }>(
    `SELECT COUNT(*) AS n,
            SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
            SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
       FROM transactions WHERE user_id = ?`,
    [userId],
  );
  const recent = await all(
    `SELECT t.id, t.amount, t.type, t.description, t.date, t.category_id, t.source, c.name AS category_name
       FROM transactions t LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ? ORDER BY t.date DESC, t.id DESC LIMIT 6`,
    [userId],
  );

  res.json({
    success: true,
    data: {
      months,
      range: { start, end },
      period,
      previous,
      cashFlow,
      categoryBreakdown,
      recent,
      averages: await monthlyAverages(userId, now),
      transactionCount: totals?.n ?? 0,
      // Kept for older clients.
      totalIncome: totals?.income ?? 0,
      totalExpense: totals?.expense ?? 0,
      balance: (totals?.income ?? 0) - (totals?.expense ?? 0),
    },
  });
};
