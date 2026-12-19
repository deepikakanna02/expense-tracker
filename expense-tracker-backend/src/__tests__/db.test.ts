import { describe, expect, it } from 'vitest';
import { all, isPostgres, toPg } from '../config/db';
import { initDb } from '../config/schema';

describe('toPg (SQLite dialect to Postgres)', () => {
  it('numbers placeholders in order', () => {
    expect(toPg('SELECT * FROM t WHERE a = ? AND b = ?')).toBe('SELECT * FROM t WHERE a = $1 AND b = $2');
  });
  it('returns the new id from inserts into id tables', () => {
    expect(toPg('INSERT INTO users (email) VALUES (?)')).toBe('INSERT INTO users (email) VALUES ($1) RETURNING id');
    expect(toPg('INSERT INTO fire_profiles (user_id) VALUES (?)')).toBe('INSERT INTO fire_profiles (user_id) VALUES ($1)');
  });
  it('turns INSERT OR IGNORE into ON CONFLICT DO NOTHING', () => {
    expect(toPg('INSERT OR IGNORE INTO transactions (a) VALUES (?)')).toBe(
      'INSERT INTO transactions (a) VALUES ($1) ON CONFLICT DO NOTHING RETURNING id',
    );
  });
  it('writes timestamps in UTC without depending on the session time zone', () => {
    expect(toPg('UPDATE fire_profiles SET updated_at = CURRENT_TIMESTAMP WHERE user_id = ?')).toBe(
      "UPDATE fire_profiles SET updated_at = (now() AT TIME ZONE 'UTC') WHERE user_id = $1",
    );
  });
  it('leaves upserts alone apart from placeholders', () => {
    expect(toPg('INSERT INTO fire_profiles (user_id, data) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data')).toBe(
      'INSERT INTO fire_profiles (user_id, data) VALUES ($1, $2) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data',
    );
    expect(toPg('INSERT INTO fire_profiles (user_id, updated_at) VALUES (?, CURRENT_TIMESTAMP)')).toBe(
      "INSERT INTO fire_profiles (user_id, updated_at) VALUES ($1, (now() AT TIME ZONE 'UTC'))",
    );
  });
});

describe('indexes', () => {
  // The dashboard aggregates must be answered from the covering index alone (no table lookup per row),
  // which roughly doubled dashboard throughput at 10,000 transactions. SQLite only: Postgres plans differ.
  it.skipIf(isPostgres)('dashboard range sums read only the covering index', async () => {
    await initDb();
    const plan = await all<{ detail: string }>(
      `EXPLAIN QUERY PLAN
       SELECT SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END)
         FROM transactions WHERE user_id = ? AND date BETWEEN ? AND ?`,
      [1, '2026-01-01', '2026-12-31'],
    );
    expect(plan.map((p) => p.detail).join(' ')).toContain('COVERING INDEX idx_transactions_user_date_cover');
  });
});
