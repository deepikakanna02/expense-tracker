export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const badRequest = (message: string) => new HttpError(400, message);

const MAX_AMOUNT = 1e11;

/** A positive amount in rupees with at most 2 decimals. */
export function parseAmount(value: unknown): number {
  const n = typeof value === 'string' ? Number(value.replace(/,/g, '')) : Number(value);
  if (!Number.isFinite(n) || n <= 0) throw badRequest('Amount must be a positive number');
  if (n > MAX_AMOUNT) throw badRequest('Amount is too large');
  return Math.round(n * 100) / 100;
}

/** A real calendar date in YYYY-MM-DD form. */
export function parseDate(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw badRequest('Date must be in YYYY-MM-DD format');
  }
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) throw badRequest('Date is not valid');
  return value;
}

export function parseType(value: unknown): 'income' | 'expense' {
  if (value !== 'income' && value !== 'expense') throw badRequest('Type must be income or expense');
  return value;
}

export function parseText(value: unknown, field: string, max: number): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') throw badRequest(`${field} must be text`);
  const t = value.trim();
  if (t.length > max) throw badRequest(`${field} must be at most ${max} characters`);
  return t || null;
}

export function parseId(value: unknown): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw badRequest('Invalid id');
  return n;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Local date as YYYY-MM-DD (server time zone). */
export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
