import { Request, Response } from 'express';
import { all, get, run } from '../config/db';
import { userIdOf } from '../middleware/authMiddleware';
import { HttpError, badRequest, parseId, parseText } from '../utils/validate';

const findOwned = async (id: number, userId: number) => {
  const cat = await get('SELECT * FROM categories WHERE id = ? AND user_id = ?', [id, userId]);
  if (!cat) throw new HttpError(404, 'Category not found');
  return cat;
};

const parseName = (value: unknown) => {
  const name = parseText(value, 'Name', 40);
  if (!name) throw badRequest('Name is required');
  return name;
};

const ensureUnique = async (name: string, userId: number, exceptId = 0) => {
  const dup = await get('SELECT id FROM categories WHERE user_id = ? AND lower(name) = lower(?) AND id != ?', [
    userId,
    name,
    exceptId,
  ]);
  if (dup) throw badRequest('You already have a category with this name');
};

export const getCategories = async (_req: Request, res: Response) => {
  const categories = await all(
    `SELECT c.*, COUNT(t.id) AS transaction_count
       FROM categories c
       LEFT JOIN transactions t ON t.category_id = c.id
      WHERE c.user_id = ?
      GROUP BY c.id
      ORDER BY c.name COLLATE NOCASE`,
    [userIdOf(res)],
  );
  res.json({ success: true, data: categories });
};

export const createCategory = async (req: Request, res: Response) => {
  const userId = userIdOf(res);
  const name = parseName(req.body?.name);
  await ensureUnique(name, userId);
  const { lastID } = await run('INSERT INTO categories (name, user_id) VALUES (?, ?)', [name, userId]);
  res.status(201).json({ success: true, data: await get('SELECT * FROM categories WHERE id = ?', [lastID]) });
};

export const updateCategory = async (req: Request, res: Response) => {
  const userId = userIdOf(res);
  const id = parseId(req.params.id);
  await findOwned(id, userId);
  const name = parseName(req.body?.name);
  await ensureUnique(name, userId, id);
  await run('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
  res.json({ success: true, data: await get('SELECT * FROM categories WHERE id = ?', [id]) });
};

export const deleteCategory = async (req: Request, res: Response) => {
  const userId = userIdOf(res);
  const id = parseId(req.params.id);
  await findOwned(id, userId);
  // Transactions keep their amounts and become uncategorised.
  await run('UPDATE transactions SET category_id = NULL WHERE category_id = ? AND user_id = ?', [id, userId]);
  await run('DELETE FROM categories WHERE id = ?', [id]);
  res.json({ success: true, message: 'Category deleted' });
};

/** Throws unless the category is empty or belongs to the user. Returns the id or null. */
export const ownedCategoryId = async (value: unknown, userId: number): Promise<number | null> => {
  if (value === undefined || value === null || value === '') return null;
  const id = parseId(value);
  const cat = await get('SELECT id FROM categories WHERE id = ? AND user_id = ?', [id, userId]);
  if (!cat) throw badRequest('Category not found');
  return id;
};
