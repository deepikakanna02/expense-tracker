import { describe, expect, it } from 'vitest';
import { toPg } from '../config/db';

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
  it('leaves upserts alone apart from placeholders', () => {
    expect(toPg('INSERT INTO fire_profiles (user_id, data) VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data')).toBe(
      'INSERT INTO fire_profiles (user_id, data) VALUES ($1, $2) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data',
    );
  });
});
