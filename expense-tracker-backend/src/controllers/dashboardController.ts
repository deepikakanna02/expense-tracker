import { Request, Response } from 'express';
import db from '../config/db';

export const getDashboard = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    // Totals
    const totals = await new Promise<any>((resolve, reject) => {
      db.get(`
        SELECT 
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as totalIncome,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as totalExpense
        FROM transactions WHERE user_id = ?
      `, [userId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    const totalIncome = totals?.totalIncome || 0;
    const totalExpense = totals?.totalExpense || 0;
    const balance = totalIncome - totalExpense;

    // Category breakdown
    const categoryBreakdown = await new Promise<any[]>((resolve, reject) => {
      db.all(`
        SELECT c.name, SUM(t.amount) as total 
        FROM transactions t
        JOIN categories c ON t.category_id = c.id
        WHERE t.user_id = ? AND t.type = 'expense'
        GROUP BY c.name
        ORDER BY total DESC
      `, [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Monthly analysis
    const monthlyAnalysis = await new Promise<any[]>((resolve, reject) => {
      db.all(`
        SELECT 
          strftime('%Y-%m', date) as month,
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
        FROM transactions 
        WHERE user_id = ? AND date >= date('now', '-6 months')
        GROUP BY month
        ORDER BY month ASC
      `, [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        balance,
        categoryBreakdown,
        monthlyAnalysis
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard data' });
  }
};