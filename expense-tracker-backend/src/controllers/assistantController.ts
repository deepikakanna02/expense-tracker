import { Request, Response } from 'express';
import { all } from '../config/db';
import { userIdOf } from '../middleware/authMiddleware';
import { SUGGESTED_QUESTIONS, Tx, answer } from '../services/assistant';
import { badRequest, isoDate } from '../utils/validate';

export const ask = async (req: Request, res: Response) => {
  const question = req.body?.question;
  if (typeof question !== 'string' || !question.trim()) throw badRequest('Ask a question');
  const userId = userIdOf(res);
  const now = new Date();
  const since = isoDate(new Date(now.getFullYear() - 1, now.getMonth(), 1));
  const txs = await all<Tx>(
    `SELECT t.amount, t.type, t.date, t.description, c.name AS category_name
       FROM transactions t LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ? AND t.date >= ?`,
    [userId, since],
  );
  const cats = await all<{ name: string }>('SELECT name FROM categories WHERE user_id = ?', [userId]);
  res.json({ success: true, data: answer(question, txs, cats.map((c) => c.name), now) });
};

export const suggestions = (_req: Request, res: Response) => {
  res.json({ success: true, data: SUGGESTED_QUESTIONS });
};
