import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { get, run } from '../config/db';
import { DEFAULT_CATEGORIES } from '../config/schema';
import { getJwtSecret, userIdOf } from '../middleware/authMiddleware';
import { hashPassword, comparePassword } from '../utils/helpers';
import { EMAIL_RE, HttpError, badRequest, parseText } from '../utils/validate';

interface UserRow {
  id: number;
  email: string;
  name: string | null;
  password: string;
  created_at: string;
}

const publicUser = (u: UserRow) => ({ id: u.id, email: u.email, name: u.name, created_at: u.created_at });
const signToken = (id: number) => jwt.sign({ id }, getJwtSecret(), { expiresIn: '7d' });

export const register = async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const name = parseText(req.body?.name, 'Name', 60);
  if (!EMAIL_RE.test(email)) throw badRequest('Enter a valid email address');
  if (password.length < 8) throw badRequest('Password must be at least 8 characters');

  const existing = await get('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) throw badRequest('An account with this email already exists');

  const { lastID } = await run('INSERT INTO users (email, password, name) VALUES (?, ?, ?)', [
    email,
    await hashPassword(password),
    name,
  ]);
  for (const c of DEFAULT_CATEGORIES) {
    await run('INSERT INTO categories (name, user_id) VALUES (?, ?)', [c, lastID]);
  }
  const user = (await get<UserRow>('SELECT * FROM users WHERE id = ?', [lastID]))!;
  res.status(201).json({ success: true, data: { token: signToken(lastID), user: publicUser(user) } });
};

export const login = async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) throw badRequest('Email and password are required');

  const user = await get<UserRow>('SELECT * FROM users WHERE email = ?', [email]);
  if (!user || !(await comparePassword(password, user.password))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  res.json({ success: true, data: { token: signToken(user.id), user: publicUser(user) } });
};

export const me = async (_req: Request, res: Response) => {
  const user = await get<UserRow>('SELECT * FROM users WHERE id = ?', [userIdOf(res)]);
  if (!user) throw new HttpError(401, 'Account not found');
  res.json({ success: true, data: publicUser(user) });
};

export const updateMe = async (req: Request, res: Response) => {
  const name = parseText(req.body?.name, 'Name', 60);
  await run('UPDATE users SET name = ? WHERE id = ?', [name, userIdOf(res)]);
  const user = (await get<UserRow>('SELECT * FROM users WHERE id = ?', [userIdOf(res)]))!;
  res.json({ success: true, data: publicUser(user) });
};
