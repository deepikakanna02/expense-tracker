import { Request, Response } from 'express';
import db from '../config/db';

export const getCategories = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const categories = await new Promise<any[]>((resolve, reject) => {
      db.all('SELECT * FROM categories WHERE user_id = ?', [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    const userId = (req as any).user.id;
    const result = await new Promise<any>((resolve, reject) => {
      db.run('INSERT INTO categories (name, user_id) VALUES (?, ?)', [name, userId], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      });
    });
    const inserted = await new Promise<any>((resolve, reject) => {
      db.get('SELECT * FROM categories WHERE id = ?', [result.id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
    res.status(201).json({ success: true, data: inserted });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create category' });
  }
};