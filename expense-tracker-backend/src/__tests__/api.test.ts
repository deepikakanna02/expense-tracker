import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import app from '../app';
import { initDb } from '../config/schema';
import { isoDate } from '../utils/validate';

const api = request(app);
let token = '';
let otherToken = '';
const auth = (t = token) => ({ Authorization: `Bearer ${t}` });

const signup = async (email: string, name?: string) => {
  const res = await api.post('/api/auth/register').send({ email, password: 'correct horse', name });
  expect(res.status).toBe(201);
  return res.body.data.token as string;
};

beforeAll(async () => {
  await initDb();
  token = await signup('deepika@example.com', 'Deepika');
  otherToken = await signup('other@example.com');
});

describe('auth', () => {
  it('works on a fresh database and seeds default categories', async () => {
    const cats = await api.get('/api/categories').set(auth());
    expect(cats.body.data.map((c: { name: string }) => c.name)).toContain('Food');
  });

  it('rejects duplicate emails, weak passwords and bad emails', async () => {
    expect((await api.post('/api/auth/register').send({ email: 'DEEPIKA@example.com', password: 'correct horse' })).status).toBe(400);
    expect((await api.post('/api/auth/register').send({ email: 'new@example.com', password: 'short' })).status).toBe(400);
    expect((await api.post('/api/auth/register').send({ email: 'not-an-email', password: 'correct horse' })).status).toBe(400);
  });

  it('logs in case-insensitively and returns the user', async () => {
    const res = await api.post('/api/auth/login').send({ email: 'Deepika@Example.com', password: 'correct horse' });
    expect(res.status).toBe(200);
    expect(res.body.data.user).toMatchObject({ email: 'deepika@example.com', name: 'Deepika' });
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects a wrong password and missing tokens', async () => {
    expect((await api.post('/api/auth/login').send({ email: 'deepika@example.com', password: 'nope nope' })).status).toBe(401);
    expect((await api.get('/api/transactions')).status).toBe(401);
    expect((await api.get('/api/transactions').set(auth('garbage'))).status).toBe(401);
  });
});

describe('transactions', () => {
  let foodId = 0;
  let otherUsersCategory = 0;

  beforeAll(async () => {
    foodId = (await api.get('/api/categories').set(auth())).body.data.find((c: { name: string }) => c.name === 'Food').id;
    otherUsersCategory = (await api.get('/api/categories').set(auth(otherToken))).body.data[0].id;
  });

  it('creates, filters, updates and deletes', async () => {
    const created = await api.post('/api/transactions').set(auth()).send({ amount: '1,250.50', type: 'expense', date: '2026-12-10', description: 'Swiggy', category_id: foodId });
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ amount: 1250.5, category_name: 'Food', source: 'manual' });
    const id = created.body.data.id;

    const list = await api.get('/api/transactions?type=expense&search=swig').set(auth());
    expect(list.body.data).toHaveLength(1);

    const upd = await api.put(`/api/transactions/${id}`).set(auth()).send({ amount: 1300 });
    expect(upd.body.data.amount).toBe(1300);

    expect((await api.delete(`/api/transactions/${id}`).set(auth())).status).toBe(200);
    expect((await api.delete(`/api/transactions/${id}`).set(auth())).status).toBe(404);
  });

  it('rejects zero, negative and non-numeric amounts (regression: -50 used to raise the balance)', async () => {
    for (const amount of [0, -50, 'abc']) {
      const res = await api.post('/api/transactions').set(auth()).send({ amount, type: 'expense', date: '2026-12-01' });
      expect(res.status).toBe(400);
    }
  });

  it('rejects invalid dates', async () => {
    const res = await api.post('/api/transactions').set(auth()).send({ amount: 10, type: 'expense', date: '2026-02-30' });
    expect(res.status).toBe(400);
  });

  it("will not file a transaction under another user's category (regression)", async () => {
    const res = await api.post('/api/transactions').set(auth()).send({ amount: 10, type: 'expense', date: '2026-12-01', category_id: otherUsersCategory });
    expect(res.status).toBe(400);
  });

  it("cannot touch another user's transaction", async () => {
    const mine = await api.post('/api/transactions').set(auth()).send({ amount: 10, type: 'expense', date: '2026-12-01' });
    expect((await api.put(`/api/transactions/${mine.body.data.id}`).set(auth(otherToken)).send({ amount: 1 })).status).toBe(404);
    expect((await api.delete(`/api/transactions/${mine.body.data.id}`).set(auth(otherToken))).status).toBe(404);
  });

  it('exports CSV and neutralises formulas', async () => {
    await api.post('/api/transactions').set(auth()).send({ amount: 5, type: 'expense', date: '2026-12-02', description: '=HYPERLINK("x")' });
    const res = await api.get('/api/transactions/export.csv').set(auth());
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text.split('\n')[0]).toBe('date,type,amount,category,description,source');
    expect(res.text).toContain(`"'=HYPERLINK(""x"")"`);
  });
});

describe('categories', () => {
  it('renames, blocks duplicates, and deleting keeps transactions', async () => {
    const c = await api.post('/api/categories').set(auth()).send({ name: 'Pets' });
    expect(c.status).toBe(201);
    expect((await api.post('/api/categories').set(auth()).send({ name: 'pets' })).status).toBe(400);
    const t = await api.post('/api/transactions').set(auth()).send({ amount: 700, type: 'expense', date: '2026-12-03', category_id: c.body.data.id });
    expect((await api.put(`/api/categories/${c.body.data.id}`).set(auth()).send({ name: 'Pet care' })).body.data.name).toBe('Pet care');
    expect((await api.delete(`/api/categories/${c.body.data.id}`).set(auth())).status).toBe(200);
    const after = await api.get(`/api/transactions?search=`).set(auth());
    expect(after.body.data.find((x: { id: number }) => x.id === t.body.data.id).category_id).toBeNull();
  });
});

describe('dashboard', () => {
  it('returns period totals, buckets and categories', async () => {
    const t2 = await signup('dash@example.com');
    const today = isoDate(new Date());
    await api.post('/api/transactions').set(auth(t2)).send({ amount: 50000, type: 'income', date: today });
    await api.post('/api/transactions').set(auth(t2)).send({ amount: 20000, type: 'expense', date: today });
    const res = await api.get('/api/dashboard?months=6').set(auth(t2));
    expect(res.status).toBe(200);
    expect(res.body.data.cashFlow).toHaveLength(6);
    expect(res.body.data.period).toMatchObject({ income: 50000, expense: 20000, net: 30000, savingsRate: 0.6 });
    expect(res.body.data.categoryBreakdown[0]).toMatchObject({ name: 'Uncategorised', total: 20000 });
    const week = await api.get('/api/dashboard?months=1').set(auth(t2));
    expect(week.body.data.cashFlow.length).toBeGreaterThanOrEqual(4);
  });
});

describe('sms import', () => {
  const sms = 'Rs.486.00 debited from A/c XX1234 on 16-12-26 to VPA swiggy@icici UPI Ref No 634512345678\n\n123456 is your OTP';

  it('previews, imports once, and maps the suggested category', async () => {
    const preview = await api.post('/api/sms/parse').set(auth()).send({ text: sms });
    expect(preview.body.data.parsed).toHaveLength(1);
    expect(preview.body.data.skipped).toHaveLength(1);
    const item = preview.body.data.parsed[0];
    expect(item.categoryId).toBeTypeOf('number');

    const first = await api.post('/api/sms/import').set(auth()).send({ items: [item] });
    expect(first.body.data).toEqual({ created: 1, duplicates: 0 });
    const again = await api.post('/api/sms/import').set(auth()).send({ items: [item] });
    expect(again.body.data).toEqual({ created: 0, duplicates: 1 });

    const preview2 = await api.post('/api/sms/parse').set(auth()).send({ text: sms });
    expect(preview2.body.data.parsed[0].alreadyImported).toBe(true);
  });

  it('accepts forwarded SMS on the webhook with the secret token only', async () => {
    const { token: hook } = (await api.get('/api/sms/token').set(auth(otherToken))).body.data;
    const msg = 'INR 40,000.00 credited to your A/c XX9999 on 15/12/2026 by NEFT from ACME SALARY';
    const ok = await api.post(`/api/sms/webhook/${hook}`).set('Content-Type', 'text/plain').send(msg);
    expect(ok.body.data).toMatchObject({ imported: true, amount: 40000, type: 'income' });
    const dup = await api.post(`/api/sms/webhook/${hook}`).send({ message: msg });
    expect(dup.body.data).toMatchObject({ imported: false, duplicate: true });
    expect((await api.post('/api/sms/webhook/wrong-token-wrong-token').send({ text: msg })).status).toBe(404);

    const rotated = (await api.post('/api/sms/token/rotate').set(auth(otherToken))).body.data.token;
    expect(rotated).not.toBe(hook);
    expect((await api.post(`/api/sms/webhook/${hook}`).send({ text: msg })).status).toBe(404);
  });
});

describe('fire profile', () => {
  it('saves, validates and reads back inputs', async () => {
    const bad = await api.put('/api/fire').set(auth()).send({ currentAge: 40, retirementAge: 35 });
    expect(bad.status).toBe(400);
    const ok = await api.put('/api/fire').set(auth()).send({ currentAge: 24, retirementAge: 45, monthlyExpense: 40000, junk: 'ignored' });
    expect(ok.body.data.inputs).toEqual({ currentAge: 24, retirementAge: 45, monthlyExpense: 40000 });
    const read = await api.get('/api/fire').set(auth());
    expect(read.body.data.inputs.retirementAge).toBe(45);
    expect(read.body.data.averages).toHaveProperty('expense');
  });

  it('averages complete months only, so a new user is not planned on a few days of spending', async () => {
    const t = await signup('fresh@example.com');
    const now = new Date();
    const post = (amount: number, date: string) => api.post('/api/transactions').set(auth(t)).send({ type: 'expense', amount, date, description: 'x' });
    await post(500, isoDate(new Date(now.getFullYear(), now.getMonth(), 1)));
    expect((await api.get('/api/fire').set(auth(t))).body.data.averages.monthsCounted).toBe(0);
    await post(30000, isoDate(new Date(now.getFullYear(), now.getMonth() - 1, 10)));
    const avg = (await api.get('/api/fire').set(auth(t))).body.data.averages;
    expect(avg).toMatchObject({ monthsCounted: 1, expense: 30000 });
  });
});

describe('assistant and misc', () => {
  it('answers a question from the user data', async () => {
    const res = await api.post('/api/assistant/ask').set(auth()).send({ question: 'Where did my money go this month?' });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('head');
  });

  it('returns JSON 404s and handles bad JSON', async () => {
    expect((await api.get('/api/nope')).status).toBe(404);
    const bad = await api.post('/api/auth/login').set('Content-Type', 'application/json').send('{bad');
    expect(bad.status).toBe(400);
  });
});
