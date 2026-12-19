import { all, exec, isPostgres, run } from './db';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  user_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  amount REAL NOT NULL,
  type TEXT NOT NULL DEFAULT 'expense',
  description TEXT,
  date DATE NOT NULL,
  category_id INTEGER,
  user_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fire_profiles (
  user_id INTEGER PRIMARY KEY,
  data TEXT NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
`;

/**
 * The same tables in Postgres. Dates stay 'YYYY-MM-DD' text, as in SQLite, so date range filters and
 * substr(date, 1, 7) behave identically; every later column is part of the table from the start.
 */
const SCHEMA_PG = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT,
  sms_token TEXT,
  created_at TIMESTAMP DEFAULT (now() AT TIME ZONE 'UTC')
);

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT (now() AT TIME ZONE 'UTC')
);

CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  amount DOUBLE PRECISION NOT NULL,
  type TEXT NOT NULL DEFAULT 'expense',
  description TEXT,
  date TEXT NOT NULL,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source TEXT NOT NULL DEFAULT 'manual',
  external_ref TEXT,
  created_at TIMESTAMP DEFAULT (now() AT TIME ZONE 'UTC')
);

CREATE TABLE IF NOT EXISTS fire_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  data TEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT (now() AT TIME ZONE 'UTC')
);
`;

/** Columns added after the first release. Added in place so existing databases keep their data. */
const COLUMN_MIGRATIONS: { table: string; column: string; ddl: string }[] = [
  { table: 'users', column: 'name', ddl: 'ALTER TABLE users ADD COLUMN name TEXT' },
  { table: 'users', column: 'sms_token', ddl: 'ALTER TABLE users ADD COLUMN sms_token TEXT' },
  { table: 'transactions', column: 'source', ddl: "ALTER TABLE transactions ADD COLUMN source TEXT NOT NULL DEFAULT 'manual'" },
  { table: 'transactions', column: 'external_ref', ddl: 'ALTER TABLE transactions ADD COLUMN external_ref TEXT' },
];

const INDEXES = `
-- Covering index: the dashboard and summary aggregates read type, amount and category straight from the index,
-- without a table lookup per row (it replaces the older (user_id, date) index, which it also serves).
DROP INDEX IF EXISTS idx_transactions_user_date;
CREATE INDEX IF NOT EXISTS idx_transactions_user_date_cover ON transactions(user_id, date, type, amount, category_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_user_ref ON transactions(user_id, external_ref) WHERE external_ref IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_sms_token ON users(sms_token) WHERE sms_token IS NOT NULL;
`;

export const DEFAULT_CATEGORIES = [
  'Food', 'Rent', 'Travel', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Salary', 'Investments', 'Other',
];

let ready: Promise<void> | null = null;

/** Creates tables and runs column migrations. Safe to call more than once. */
export function initDb(): Promise<void> {
  ready ??= (async () => {
    if (isPostgres) {
      await exec(SCHEMA_PG);
      await exec(INDEXES);
      return;
    }
    await run('PRAGMA foreign_keys = ON');
    await exec(SCHEMA);
    for (const m of COLUMN_MIGRATIONS) {
      const cols = await all<{ name: string }>(`PRAGMA table_info(${m.table})`);
      if (!cols.some((c) => c.name === m.column)) await run(m.ddl);
    }
    await exec(INDEXES);
  })();
  return ready;
}
