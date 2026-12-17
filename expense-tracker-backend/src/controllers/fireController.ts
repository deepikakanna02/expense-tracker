import { Request, Response } from 'express';
import { get, run } from '../config/db';
import { userIdOf } from '../middleware/authMiddleware';
import { badRequest } from '../utils/validate';
import { monthlyAverages } from './dashboardController';

/** Field -> [min, max]. The calculation itself runs in the browser; the server stores inputs only. */
const FIELDS: Record<string, [number, number]> = {
  currentAge: [15, 80],
  retirementAge: [20, 85],
  lifeExpectancy: [40, 110],
  monthlyExpense: [0, 1e9],
  currentCorpus: [0, 1e12],
  inflation: [0, 20],
  equityReturn: [0, 30],
  debtReturn: [0, 20],
  equityNow: [0, 100],
  equityAtRetirement: [0, 100],
  postRetirementReturn: [0, 20],
  stepUp: [0, 30],
  monthlyIncome: [0, 1e9],
};

export const getFireProfile = async (_req: Request, res: Response) => {
  const userId = userIdOf(res);
  const row = await get<{ data: string; updated_at: string }>('SELECT data, updated_at FROM fire_profiles WHERE user_id = ?', [userId]);
  res.json({
    success: true,
    data: {
      inputs: row ? JSON.parse(row.data) : null,
      updatedAt: row?.updated_at ?? null,
      averages: await monthlyAverages(userId),
    },
  });
};

export const saveFireProfile = async (req: Request, res: Response) => {
  const body = req.body ?? {};
  const clean: Record<string, number> = {};
  for (const [key, [min, max]] of Object.entries(FIELDS)) {
    const v = Number(body[key]);
    if (body[key] === undefined || body[key] === null || body[key] === '') continue;
    if (!Number.isFinite(v) || v < min || v > max) throw badRequest(`${key} must be between ${min} and ${max}`);
    clean[key] = v;
  }
  if (clean.retirementAge !== undefined && clean.currentAge !== undefined && clean.retirementAge <= clean.currentAge) {
    throw badRequest('Retirement age must be after your current age');
  }
  await run(
    `INSERT INTO fire_profiles (user_id, data, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP`,
    [userIdOf(res), JSON.stringify(clean)],
  );
  res.json({ success: true, data: { inputs: clean } });
};
