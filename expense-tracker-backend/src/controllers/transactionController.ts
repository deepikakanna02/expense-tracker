import { Request, Response } from 'express';
import db from '../config/db';

export const getTransactions = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { type, category_id, start_date, end_date, search } = req.query;

    let query = `
      SELECT t.*, c.name as category_name
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
    `;
    const params: any[] = [userId];

    if (type && (type === 'income' || type === 'expense')) {
      query += ' AND t.type = ?';
      params.push(type);
    }

    if (category_id) {
      query += ' AND t.category_id = ?';
      params.push(category_id);
    }

    if (start_date) {
      query += ' AND t.date >= ?';
      params.push(start_date);
    }

    if (end_date) {
      query += ' AND t.date <= ?';
      params.push(end_date);
    }

    if (search) {
      query += ' AND t.description LIKE ?';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY t.date DESC';

    const transactions = await new Promise<any[]>((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    res.json({ success: true, data: transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch transactions' });
  }
};

export const createTransaction = async (req: Request, res: Response) => {
  try {
    const { amount, type, description, date, category_id } = req.body;
    if (!amount || !type || !date) {
      return res.status(400).json({ success: false, message: 'Amount, type, and date are required' });
    }
    if (type !== 'income' && type !== 'expense') {
      return res.status(400).json({ success: false, message: 'Type must be income or expense' });
    }
    const userId = (req as any).user.id;
    const result = await new Promise<any>((resolve, reject) => {
      db.run('INSERT INTO transactions (amount, type, description, date, category_id, user_id) VALUES (?, ?, ?, ?, ?, ?)', [amount, type, description, date, category_id, userId], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      });
    });
    const inserted = await new Promise<any>((resolve, reject) => {
      db.get('SELECT t.*, c.name as category_name FROM transactions t LEFT JOIN categories c ON t.category_id = c.id WHERE t.id = ?', [result.id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
    res.status(201).json({ success: true, data: inserted });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create transaction' });
  }
};

export const updateTransaction = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amount, type, description, date, category_id } = req.body;
    const userId = (req as any).user.id;

    if (type && type !== 'income' && type !== 'expense') {
      return res.status(400).json({ success: false, message: 'Type must be income or expense' });
    }

    // Check if transaction exists and belongs to user
    const existing = await new Promise<any>((resolve, reject) => {
      db.get('SELECT * FROM transactions WHERE id = ? AND user_id = ?', [id, userId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    const updates: string[] = [];
    const params: any[] = [];

    if (amount !== undefined) {
      updates.push('amount = ?');
      params.push(amount);
    }
    if (type !== undefined) {
      updates.push('type = ?');
      params.push(type);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }
    if (date !== undefined) {
      updates.push('date = ?');
      params.push(date);
    }
    if (category_id !== undefined) {
      updates.push('category_id = ?');
      params.push(category_id);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    params.push(id, userId);
    const query = `UPDATE transactions SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`;

    await new Promise<void>((resolve, reject) => {
      db.run(query, params, function(err) {
        if (err) reject(err);
        else resolve();
      });
    });

    const updated = await new Promise<any>((resolve, reject) => {
      db.get('SELECT t.*, c.name as category_name FROM transactions t LEFT JOIN categories c ON t.category_id = c.id WHERE t.id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update transaction' });
  }
};

export const deleteTransaction = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const existing = await new Promise<any>((resolve, reject) => {
      db.get('SELECT * FROM transactions WHERE id = ? AND user_id = ?', [id, userId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    await new Promise<void>((resolve, reject) => {
      db.run('DELETE FROM transactions WHERE id = ? AND user_id = ?', [id, userId], function(err) {
        if (err) reject(err);
        else resolve();
      });
    });

    res.json({ success: true, message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete transaction' });
  }
};

export const getTransactionSummary = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    // Get totals
    const totals = await new Promise<any>((resolve, reject) => {
      db.get(`
        SELECT 
          COUNT(*) as totalTransactions,
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as totalIncome,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as totalExpense
        FROM transactions WHERE user_id = ?
      `, [userId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    const balance = (totals.totalIncome || 0) - (totals.totalExpense || 0);

    // Most spent category
    const mostSpent = await new Promise<any>((resolve, reject) => {
      db.get(`
        SELECT c.name, SUM(t.amount) as total
        FROM transactions t
        JOIN categories c ON t.category_id = c.id
        WHERE t.user_id = ? AND t.type = 'expense'
        GROUP BY c.name
        ORDER BY total DESC
        LIMIT 1
      `, [userId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    // Recent transactions
    const recent = await new Promise<any[]>((resolve, reject) => {
      db.all(`
        SELECT t.*, c.name as category_name
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        WHERE t.user_id = ?
        ORDER BY t.date DESC
        LIMIT 5
      `, [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    res.json({
      success: true,
      data: {
        totalTransactions: totals.totalTransactions || 0,
        totalIncome: totals.totalIncome || 0,
        totalExpense: totals.totalExpense || 0,
        balance,
        mostSpentCategory: mostSpent?.name || null,
        recentTransactions: recent
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch summary' });
  }
};