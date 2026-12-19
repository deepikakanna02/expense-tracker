import { Request, Response } from 'express';
import { all, get, run } from '../config/db';
import { userIdOf } from '../middleware/authMiddleware';
import { HttpError, badRequest, parseAmount, parseDate, parseId, parseText, parseType } from '../utils/validate';
import { ownedCategoryId } from './categoryController';

const SELECT = `SELECT t.id, t.amount, t.type, t.description, t.date, t.category_id, t.source, t.created_at,
                       c.name AS category_name
                  FROM transactions t
                  LEFT JOIN categories c ON t.category_id = c.id`;

const byId = (id: number) => get(`${SELECT} WHERE t.id = ?`, [id]);

/** Builds the WHERE clause shared by the list and CSV export. */
function filters(req: Request, userId: number) {
  const { type, category_id, start_date, end_date, search } = req.query;
  let where = 'WHERE t.user_id = ?';
  const params: unknown[] = [userId];
  if (type === 'income' || type === 'expense') {
    where += ' AND t.type = ?';
    params.push(type);
  }
  if (category_id === 'none') {
    where += ' AND t.category_id IS NULL';
  } else if (category_id) {
    where += ' AND t.category_id = ?';
    params.push(parseId(category_id));
  }
  if (start_date) {
    where += ' AND t.date >= ?';
    params.push(parseDate(start_date));
  }
  if (end_date) {
    where += ' AND t.date <= ?';
    params.push(parseDate(end_date));
  }
  if (typeof search === 'string' && search.trim()) {
    where += ' AND (lower(t.description) LIKE lower(?) OR lower(c.name) LIKE lower(?))';
    params.push(`%${search.trim()}%`, `%${search.trim()}%`);
  }
  return { where, params };
}

export const getTransactions = async (req: Request, res: Response) => {
  const { where, params } = filters(req, userIdOf(res));
  const limit = Math.min(Math.max(Number(req.query.limit) || 500, 1), 2000);
  const rows = await all(`${SELECT} ${where} ORDER BY t.date DESC, t.id DESC LIMIT ?`, [...params, limit]);
  res.json({ success: true, data: rows });
};

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v);
  // Quote, and neutralise spreadsheet formulas.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const exportTransactions = async (req: Request, res: Response) => {
  const { where, params } = filters(req, userIdOf(res));
  const rows = await all<Record<string, unknown>>(`${SELECT} ${where} ORDER BY t.date DESC, t.id DESC`, params);
  const header = ['date', 'type', 'amount', 'category', 'description', 'source'];
  const lines = rows.map((r) =>
    [r.date, r.type, r.amount, r.category_name, r.description, r.source].map(csvCell).join(','),
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="kosh-transactions.csv"');
  res.send([header.join(','), ...lines].join('\n'));
};

export const createTransaction = async (req: Request, res: Response) => {
  const userId = userIdOf(res);
  const body = req.body ?? {};
  const amount = parseAmount(body.amount);
  const type = parseType(body.type);
  const date = parseDate(body.date);
  const description = parseText(body.description, 'Description', 200);
  const categoryId = await ownedCategoryId(body.category_id, userId);
  const { lastID } = await run(
    'INSERT INTO transactions (amount, type, description, date, category_id, user_id) VALUES (?, ?, ?, ?, ?, ?)',
    [amount, type, description, date, categoryId, userId],
  );
  res.status(201).json({ success: true, data: await byId(lastID) });
};

const findOwned = async (id: number, userId: number) => {
  const row = await get('SELECT id FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
  if (!row) throw new HttpError(404, 'Transaction not found');
};

export const updateTransaction = async (req: Request, res: Response) => {
  const userId = userIdOf(res);
  const id = parseId(req.params.id);
  await findOwned(id, userId);
  const body = req.body ?? {};

  const updates: string[] = [];
  const params: unknown[] = [];
  const set = (col: string, value: unknown) => {
    updates.push(`${col} = ?`);
    params.push(value);
  };
  if (body.amount !== undefined) set('amount', parseAmount(body.amount));
  if (body.type !== undefined) set('type', parseType(body.type));
  if (body.description !== undefined) set('description', parseText(body.description, 'Description', 200));
  if (body.date !== undefined) set('date', parseDate(body.date));
  if (body.category_id !== undefined) set('category_id', await ownedCategoryId(body.category_id, userId));
  if (updates.length === 0) throw badRequest('No fields to update');

  await run(`UPDATE transactions SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`, [...params, id, userId]);
  res.json({ success: true, data: await byId(id) });
};

export const deleteTransaction = async (req: Request, res: Response) => {
  const userId = userIdOf(res);
  const id = parseId(req.params.id);
  await findOwned(id, userId);
  await run('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, userId]);
  res.json({ success: true, message: 'Transaction deleted' });
};

export const getTransactionSummary = async (_req: Request, res: Response) => {
  const userId = userIdOf(res);
  const totals = await get<{ n: number; income: number | null; expense: number | null }>(
    `SELECT COUNT(*) AS n,
            SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
            SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
       FROM transactions WHERE user_id = ?`,
    [userId],
  );
  const mostSpent = await get<{ name: string }>(
    `SELECT c.name, SUM(t.amount) AS total FROM transactions t JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ? AND t.type = 'expense' GROUP BY c.id ORDER BY total DESC LIMIT 1`,
    [userId],
  );
  const recent = await all(`${SELECT} WHERE t.user_id = ? ORDER BY t.date DESC, t.id DESC LIMIT 5`, [userId]);
  const income = totals?.income ?? 0;
  const expense = totals?.expense ?? 0;
  res.json({
    success: true,
    data: {
      totalTransactions: totals?.n ?? 0,
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
      mostSpentCategory: mostSpent?.name ?? null,
      recentTransactions: recent,
    },
  });
};
