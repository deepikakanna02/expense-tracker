import sqlite3 from 'sqlite3';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

/**
 * One small data layer over two engines. DATABASE_URL picks the engine:
 * - a postgres:// or postgresql:// URL uses Postgres (hosting: data survives restarts and redeploys);
 * - anything else is a SQLite file path, or ':memory:' (local development and tests).
 * Controllers write SQLite-flavoured SQL with ? placeholders; toPg() adapts it for Postgres.
 */
const url = process.env.DATABASE_URL || './expense_tracker.db';
export const isPostgres = /^postgres(ql)?:\/\//i.test(url);

export interface RunResult {
  lastID: number;
  changes: number;
}

/** Tables whose inserts report the new row's id (lastID). */
const ID_TABLES = /^\s*INSERT\s+INTO\s+(users|categories|transactions)\b/i;

/** Rewrites the SQLite dialect the controllers use into Postgres: $n placeholders, ON CONFLICT DO NOTHING, RETURNING id. */
export function toPg(sql: string): string {
  let n = 0;
  let out = sql.replace(/\?/g, () => `$${++n}`);
  if (/^\s*INSERT\s+OR\s+IGNORE\s+/i.test(out)) out = `${out.replace(/INSERT\s+OR\s+IGNORE\s+/i, 'INSERT ')} ON CONFLICT DO NOTHING`;
  if (ID_TABLES.test(out) && !/\bRETURNING\b/i.test(out)) out += ' RETURNING id';
  // Timestamps are stored in UTC without relying on the session time zone, which poolers such as Neon's can't set.
  return out.replace(/\bCURRENT_TIMESTAMP\b/gi, "(now() AT TIME ZONE 'UTC')");
}

let pool: pg.Pool | null = null;
let lite: sqlite3.Database | null = null;

if (isPostgres) {
  // Match what SQLite hands back: counts as numbers, timestamps as 'YYYY-MM-DD HH:MM:SS' in UTC.
  pg.types.setTypeParser(20, (v) => parseInt(v, 10)); // int8, e.g. COUNT(*)
  pg.types.setTypeParser(1700, (v) => parseFloat(v)); // numeric
  pg.types.setTypeParser(1114, (v) => v.slice(0, 19)); // timestamp without time zone
  // No startup options: connection poolers (Neon's, PgBouncer) refuse them. SSL comes from sslmode in the URL;
  // channel_binding=require (Neon's default URLs) turns on SCRAM-SHA-256-PLUS.
  pool = new pg.Pool({ connectionString: url, max: 5, enableChannelBinding: /channel_binding=require/i.test(url) });
} else {
  lite = new sqlite3.Database(url);
}

/** Promise wrappers; same results from either engine. */
export const run = async (sql: string, params: unknown[] = []): Promise<RunResult> => {
  if (pool) {
    const r = await pool.query(toPg(sql), params);
    return { lastID: Number(r.rows[0]?.id ?? 0), changes: r.rowCount ?? 0 };
  }
  return new Promise((resolve, reject) => {
    lite!.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

export const get = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | undefined> => {
  if (pool) return (await pool.query(toPg(sql), params)).rows[0] as T | undefined;
  return new Promise((resolve, reject) => {
    lite!.get(sql, params, (err, row) => (err ? reject(err) : resolve(row as T | undefined)));
  });
};

export const all = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> => {
  if (pool) return (await pool.query(toPg(sql), params)).rows as T[];
  return new Promise((resolve, reject) => {
    lite!.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows as T[])));
  });
};

/** Runs several statements with no parameters (schema setup). */
export const exec = async (sql: string): Promise<void> => {
  if (pool) {
    await pool.query(sql);
    return;
  }
  return new Promise((resolve, reject) => {
    lite!.exec(sql, (err) => (err ? reject(err) : resolve()));
  });
};

/** Closes the connection (tests and shutdown). */
export const close = async (): Promise<void> => {
  if (pool) await pool.end();
  else await new Promise<void>((resolve) => lite!.close(() => resolve()));
};
