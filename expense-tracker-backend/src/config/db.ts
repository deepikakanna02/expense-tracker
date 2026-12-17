import sqlite3 from 'sqlite3';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const db = new sqlite3.Database(process.env.DATABASE_URL || './expense_tracker.db');

export interface RunResult {
  lastID: number;
  changes: number;
}

/** Promise wrappers around the callback-style sqlite3 API. */
export const run = (sql: string, params: unknown[] = []) =>
  new Promise<RunResult>((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });

export const get = <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  new Promise<T | undefined>((resolve, reject) => {
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row as T | undefined)));
  });

export const all = <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  new Promise<T[]>((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows as T[])));
  });

export const exec = (sql: string) =>
  new Promise<void>((resolve, reject) => {
    db.exec(sql, (err) => (err ? reject(err) : resolve()));
  });

export default db;
