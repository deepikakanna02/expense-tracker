import { describe, expect, it } from 'vitest';
import { Tx, answer, targetMonth } from '../services/assistant';

const now = new Date(2026, 11, 17);
const tx = (date: string, amount: number, category: string | null, type: Tx['type'] = 'expense', description: string | null = null): Tx => ({
  date, amount, type, category_name: category, description,
});

const history: Tx[] = [
  // Sep–Nov: food around 9,000
  ...['2026-09', '2026-10', '2026-11'].flatMap((m) => [
    tx(`${m}-01`, 80000, 'Salary', 'income'),
    tx(`${m}-02`, 18000, 'Rent'),
    tx(`${m}-10`, 9000, 'Food'),
    tx(`${m}-12`, 3000, 'Bills'),
  ]),
  // December: food is up
  tx('2026-12-01', 84500, 'Salary', 'income'),
  tx('2026-12-02', 18000, 'Rent'),
  tx('2026-12-05', 7000, 'Food', 'expense', 'Swiggy'),
  tx('2026-12-09', 4460, 'Food', 'expense', 'Zomato'),
  tx('2026-12-12', 1240, 'Bills', 'expense', 'BESCOM'),
];
const cats = ['Food', 'Rent', 'Bills', 'Salary'];

describe('targetMonth', () => {
  it('reads this month, last month and month names', () => {
    expect(targetMonth('where did my money go', now)).toBe('2026-12');
    expect(targetMonth('how much did i save last month', now)).toBe('2026-11');
    expect(targetMonth('where did my money go in november', now)).toBe('2026-11');
    expect(targetMonth('what about jan', new Date(2026, 1, 3))).toBe('2026-01');
  });
});

describe('answer', () => {
  it('finds the category that went over the usual', () => {
    const a = answer('Where did I overspend this month?', history, cats, now);
    expect(a.intent).toBe('overspend');
    expect(a.head).toBe('Food, at ₹11,460.');
    expect(a.body).toContain('₹2,460 over');
    expect(a.body).toContain('Swiggy for ₹7,000');
  });

  it('says what is left this month, per day', () => {
    const a = answer("What's left to spend this month?", history, cats, now);
    expect(a.intent).toBe('left');
    // 84,500 - (18,000 + 7,000 + 4,460 + 1,240) = 53,800 over 15 days (17th to 31st)
    expect(a.head).toBe('₹53,800, or ₹3,587 a day.');
  });

  it('splits where the money went', () => {
    const a = answer('Where did my money go in November?', history, cats, now);
    expect(a.intent).toBe('where');
    expect(a.split?.parts.map((p) => p.label)).toEqual(['Rent', 'Food', 'Bills']);
    expect(a.split?.parts.reduce((s, p) => s + p.pct, 0)).toBe(100);
  });

  it('answers savings questions', () => {
    const a = answer('How much did I save last month?', history, cats, now);
    expect(a.head).toBe('₹50,000, 63% of your income.');
  });

  it('answers affordability with lakhs and thousands', () => {
    expect(answer('Can I afford ₹25,000?', history, cats, now).head).toMatch(/^Yes/);
    expect(answer('can i afford 2 lakh', history, cats, now).head).toMatch(/^Not in one month/);
  });

  it('answers per-category questions', () => {
    const a = answer('How much on food this month?', history, cats, now);
    expect(a.intent).toBe('category');
    expect(a.head).toBe('₹11,460 on Food in December.');
  });

  it('is honest when it cannot answer', () => {
    expect(answer('What is the meaning of life?', history, cats, now).intent).toBe('unknown');
    expect(answer('Where did my money go?', [], cats, now).head).toMatch(/Add a few transactions/);
  });
});
