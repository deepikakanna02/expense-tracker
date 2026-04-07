import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import db from '../config/db';
import { hashPassword, comparePassword } from '../utils/helpers';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const hashed = await hashPassword(password);
    const result = await new Promise<any>((resolve, reject) => {
      db.run('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashed], function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ success: false, message: 'Email already exists' });
          }
          reject(err);
        } else {
          resolve({ id: this.lastID });
        }
      });
    });
    res.status(201).json({ success: true, data: { id: result.id } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const user = await new Promise<any>((resolve, reject) => {
      db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid email or password' });
    }
    const valid = await comparePassword(password, user.password);
    if (!valid) {
      return res.status(400).json({ success: false, message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!);
    res.json({ success: true, data: { token } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Login failed' });
  }
};