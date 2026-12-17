import crypto from 'crypto';
import { Request, Response } from 'express';
import { all, get, run } from '../config/db';
import { userIdOf } from '../middleware/authMiddleware';
import { isParsed, parseMany, parseSms } from '../services/smsParser';
import { HttpError, badRequest, parseAmount, parseDate, parseText, parseType } from '../utils/validate';
import { ownedCategoryId } from './categoryController';

const MAX_TEXT = 50_000;

/** Maps a suggested category name onto one of the user's own category ids. */
const categoryLookup = async (userId: number) => {
  const cats = await all<{ id: number; name: string }>('SELECT id, name FROM categories WHERE user_id = ?', [userId]);
  return (name: string | null) => (name ? cats.find((c) => c.name.toLowerCase() === name.toLowerCase())?.id ?? null : null);
};

const existingRefs = async (userId: number, refs: string[]) => {
  if (!refs.length) return new Set<string>();
  const rows = await all<{ external_ref: string }>(
    `SELECT external_ref FROM transactions WHERE user_id = ? AND external_ref IN (${refs.map(() => '?').join(',')})`,
    [userId, ...refs],
  );
  return new Set(rows.map((r) => r.external_ref));
};

/** Preview: parse pasted SMS without saving anything. */
export const parseSmsText = async (req: Request, res: Response) => {
  const text = req.body?.text;
  if (typeof text !== 'string' || !text.trim()) throw badRequest('Paste at least one SMS');
  if (text.length > MAX_TEXT) throw badRequest('That is too much text at once; paste fewer messages');
  const userId = userIdOf(res);
  const { parsed, skipped } = parseMany(text);
  const lookup = await categoryLookup(userId);
  const dupes = await existingRefs(userId, parsed.map((p) => p.externalRef));
  res.json({
    success: true,
    data: {
      parsed: parsed.map((p) => ({ ...p, categoryId: lookup(p.suggestedCategory), alreadyImported: dupes.has(p.externalRef) })),
      skipped,
    },
  });
};

/** Saves reviewed items. Items already imported (same external ref) are skipped, never duplicated. */
export const importSms = async (req: Request, res: Response) => {
  const userId = userIdOf(res);
  const items = req.body?.items;
  if (!Array.isArray(items) || items.length === 0) throw badRequest('Nothing to import');
  if (items.length > 200) throw badRequest('Import at most 200 messages at a time');

  let created = 0;
  let duplicates = 0;
  for (const item of items) {
    const externalRef = typeof item?.externalRef === 'string' && /^sms:[a-f0-9]{32}$/.test(item.externalRef) ? item.externalRef : null;
    if (!externalRef) throw badRequest('Each item needs the reference returned by the preview');
    const { changes } = await run(
      `INSERT OR IGNORE INTO transactions (amount, type, description, date, category_id, user_id, source, external_ref)
       VALUES (?, ?, ?, ?, ?, ?, 'sms', ?)`,
      [
        parseAmount(item.amount),
        parseType(item.type),
        parseText(item.description, 'Description', 200),
        parseDate(item.date),
        await ownedCategoryId(item.categoryId, userId),
        userId,
        externalRef,
      ],
    );
    if (changes) created++;
    else duplicates++;
  }
  res.status(201).json({ success: true, data: { created, duplicates } });
};

const newToken = () => crypto.randomBytes(24).toString('base64url');

/** The user's personal webhook token, created on first request. */
export const getSmsToken = async (_req: Request, res: Response) => {
  const userId = userIdOf(res);
  let row = await get<{ sms_token: string | null }>('SELECT sms_token FROM users WHERE id = ?', [userId]);
  if (!row?.sms_token) {
    await run('UPDATE users SET sms_token = ? WHERE id = ?', [newToken(), userId]);
    row = await get('SELECT sms_token FROM users WHERE id = ?', [userId]);
  }
  res.json({ success: true, data: { token: row!.sms_token } });
};

export const rotateSmsToken = async (_req: Request, res: Response) => {
  const userId = userIdOf(res);
  const token = newToken();
  await run('UPDATE users SET sms_token = ? WHERE id = ?', [token, userId]);
  res.json({ success: true, data: { token } });
};

/**
 * Webhook for an SMS-forwarding app on the user's Android phone. Authenticated by the secret
 * token in the URL. Accepts JSON ({ "text" | "message" | "body": "..." }) or plain text.
 */
export const smsWebhook = async (req: Request, res: Response) => {
  const token = String(req.params.token ?? '');
  if (token.length < 20) throw new HttpError(404, 'Not found');
  const user = await get<{ id: number }>('SELECT id FROM users WHERE sms_token = ?', [token]);
  if (!user) throw new HttpError(404, 'Not found');

  const body = req.body;
  const text = typeof body === 'string' ? body : body?.text ?? body?.message ?? body?.body ?? body?.msg;
  if (typeof text !== 'string' || !text.trim()) throw badRequest('No message text');
  if (text.length > 2000) throw badRequest('Message too long');

  const result = parseSms(text);
  if (!isParsed(result)) return res.json({ success: true, data: { imported: false, reason: result.reason } });

  const lookup = await categoryLookup(user.id);
  const { changes } = await run(
    `INSERT OR IGNORE INTO transactions (amount, type, description, date, category_id, user_id, source, external_ref)
     VALUES (?, ?, ?, ?, ?, ?, 'sms', ?)`,
    [result.amount, result.type, result.description, result.date, lookup(result.suggestedCategory), user.id, result.externalRef],
  );
  res.json({ success: true, data: { imported: changes > 0, duplicate: changes === 0, amount: result.amount, type: result.type } });
};
