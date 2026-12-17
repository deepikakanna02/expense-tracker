/**
 * "Ask Kosh": answers common money questions from the user's own transactions.
 * It is rule-based (no language model): it recognises a handful of question shapes and
 * always shows the numbers it used. Pure functions, so it is fully unit-tested.
 */

export interface Tx {
  amount: number;
  type: 'income' | 'expense';
  date: string; // YYYY-MM-DD
  category_name: string | null;
  description: string | null;
}

export interface Answer {
  question: string;
  intent: 'where' | 'overspend' | 'left' | 'afford' | 'category' | 'saved' | 'unknown';
  meta: string;
  head: string;
  body: string;
  split?: { title: string; parts: { label: string; amount: number; pct: number }[] };
  facts: { label: string; value: string }[];
  suggestions: string[];
}

export const SUGGESTED_QUESTIONS = [
  'Where did my money go this month?',
  'Where did I overspend this month?',
  "What's left to spend this month?",
  'How much did I save last month?',
  'Can I afford ₹25,000 next month?',
];

const MONTH_NAMES = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
const pct = (n: number) => `${Math.round(n * 100)}%`;
const monthKey = (y: number, m: number) => {
  const d = new Date(y, m, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const label = (key: string) => {
  const [y, m] = key.split('-').map(Number);
  return `${MONTH_NAMES[m - 1][0].toUpperCase()}${MONTH_NAMES[m - 1].slice(1)}${y === new Date().getFullYear() ? '' : ' ' + y}`;
};

/** Which month the question is about: a named month, "last month", or this month. */
export function targetMonth(q: string, now: Date): string {
  const y = now.getFullYear();
  const m = now.getMonth();
  if (/\b(last|previous|past) month\b/.test(q)) return monthKey(y, m - 1);
  for (let i = 0; i < 12; i++) {
    const re = new RegExp(`\\b(${MONTH_NAMES[i]}|${SHORT[i].toLowerCase()})\\b`);
    if (re.test(q)) return monthKey(i > m ? y - 1 : y, i); // a later month name means last year
  }
  return monthKey(y, m);
}

const inMonth = (txs: Tx[], key: string) => txs.filter((t) => t.date.startsWith(key));
const sum = (txs: Tx[], type: 'income' | 'expense') => txs.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);

function byCategory(txs: Tx[]) {
  const map = new Map<string, number>();
  for (const t of txs) if (t.type === 'expense') map.set(t.category_name ?? 'Uncategorised', (map.get(t.category_name ?? 'Uncategorised') ?? 0) + t.amount);
  return [...map.entries()].map(([label, amount]) => ({ label, amount })).sort((a, b) => b.amount - a.amount);
}

function splitOf(txs: Tx[], title: string): Answer['split'] {
  const cats = byCategory(txs);
  const total = cats.reduce((a, c) => a + c.amount, 0);
  if (!total) return undefined;
  const top = cats.slice(0, 4);
  const rest = cats.slice(4).reduce((a, c) => a + c.amount, 0);
  if (rest > 0) top.push({ label: 'Other', amount: rest });
  return { title, parts: top.map((c) => ({ ...c, pct: Math.round((c.amount / total) * 100) })) };
}

const daysInMonth = (key: string) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m, 0).getDate();
};

function previousMonths(key: string, n: number) {
  const [y, m] = key.split('-').map(Number);
  return Array.from({ length: n }, (_, i) => monthKey(y, m - 2 - i));
}

const parseRupees = (q: string): number | null => {
  const m = q.match(/(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand|l|lakh|lakhs|lac)?\b/i);
  if (!m) return null;
  let n = Number(m[1].replace(/,/g, ''));
  const unit = m[2]?.toLowerCase();
  if (unit === 'k' || unit === 'thousand') n *= 1_000;
  if (unit && unit.startsWith('l')) n *= 1_00_000;
  return Number.isFinite(n) && n > 0 ? n : null;
};

export function answer(questionRaw: string, txs: Tx[], categories: string[], now = new Date()): Answer {
  const question = questionRaw.trim().slice(0, 300);
  const q = question.toLowerCase();
  const key = targetMonth(q, now);
  const thisKey = monthKey(now.getFullYear(), now.getMonth());
  const month = inMonth(txs, key);
  const spent = sum(month, 'expense');
  const income = sum(month, 'income');
  const base = { question, suggestions: SUGGESTED_QUESTIONS };
  const meta = `Read ${month.length} ${label(key)} payment${month.length === 1 ? '' : 's'}`;

  if (txs.length === 0) {
    return {
      ...base,
      intent: 'unknown',
      meta: 'No transactions yet',
      head: 'Add a few transactions first.',
      body: 'Once you add spending and income, or import bank SMS, I can answer from your real numbers.',
      facts: [],
    };
  }

  // Can I afford ₹X?
  if (/\bafford\b/.test(q)) {
    const amount = parseRupees(q.replace(/\b(19|20)\d{2}\b/g, ''));
    const months = [thisKey, ...previousMonths(thisKey, 3)].slice(1);
    const nets = months.map((k) => sum(inMonth(txs, k), 'income') - sum(inMonth(txs, k), 'expense'));
    const counted = nets.filter((_, i) => inMonth(txs, months[i]).length > 0);
    const avgNet = counted.length ? counted.reduce((a, b) => a + b, 0) / counted.length : 0;
    if (!amount) {
      return { ...base, intent: 'afford', meta: 'Checked your recent months', head: 'How much is it?', body: 'Ask with an amount, for example "Can I afford ₹25,000 next month?"', facts: [{ label: 'Avg monthly savings', value: inr(avgNet) }] };
    }
    const ok = avgNet >= amount;
    return {
      ...base,
      intent: 'afford',
      meta: `Checked ${counted.length} recent month${counted.length === 1 ? '' : 's'} of spending`,
      head: ok ? `Yes, with ${inr(avgNet - amount)} to spare.` : avgNet > 0 ? `Not in one month: you'd be ${inr(amount - avgNet)} short.` : 'Not right now.',
      body: ok
        ? `You usually keep about ${inr(avgNet)} a month after spending, so ${inr(amount)} fits if the rest of the month looks normal.`
        : avgNet > 0
          ? `You usually keep about ${inr(avgNet)} a month. Saving for ${Math.ceil(amount / avgNet)} months would cover it.`
          : 'Recently you have spent as much as or more than you earned, so there is no monthly surplus to cover it yet.',
      facts: [
        { label: 'Asked about', value: inr(amount) },
        { label: 'Avg monthly savings', value: inr(avgNet) },
        { label: 'Months checked', value: String(counted.length) },
      ],
    };
  }

  // What's left to spend?
  if (/\b(left|remaining|remain)\b/.test(q)) {
    const today = now.getDate();
    const daysLeft = Math.max(daysInMonth(thisKey) - today + 1, 1);
    const tm = inMonth(txs, thisKey);
    const thisIncome = sum(tm, 'income');
    const thisSpent = sum(tm, 'expense');
    const remaining = thisIncome - thisSpent;
    return {
      ...base,
      intent: 'left',
      meta: `Read ${tm.length} ${label(thisKey)} payments`,
      head: remaining > 0 ? `${inr(remaining)}, or ${inr(remaining / daysLeft)} a day.` : thisIncome === 0 ? 'No income recorded this month yet.' : `You're ${inr(-remaining)} over this month.`,
      body:
        thisIncome === 0
          ? 'Add this month\'s salary or other income and I can tell you what is left.'
          : `That's this month's income minus what you've spent so far, with ${daysLeft} day${daysLeft === 1 ? '' : 's'} to go.`,
      split: splitOf(tm, 'Spent so far, by category'),
      facts: [
        { label: 'Income', value: inr(thisIncome) },
        { label: 'Spent', value: inr(thisSpent) },
        { label: 'Days left', value: String(daysLeft) },
      ],
    };
  }

  // Where did I overspend?
  if (/\b(overspen\w*|over ?spend\w*|too much|more than usual)\b/.test(q)) {
    const prev = previousMonths(key, 3).filter((k) => inMonth(txs, k).length > 0);
    const now_ = byCategory(month);
    if (!prev.length || !now_.length) {
      return { ...base, intent: 'overspend', meta, head: 'Not enough history yet.', body: 'I compare a month with your previous three. Add a few months of spending and ask again.', split: splitOf(month, `${label(key)} by category`), facts: [{ label: 'Spent', value: inr(spent) }] };
    }
    const avg = (cat: string) => prev.reduce((a, k) => a + (byCategory(inMonth(txs, k)).find((c) => c.label === cat)?.amount ?? 0), 0) / prev.length;
    const diffs = now_.map((c) => ({ ...c, usual: avg(c.label), over: c.amount - avg(c.label) })).sort((a, b) => b.over - a.over);
    const worst = diffs[0];
    if (worst.over <= 0) {
      return { ...base, intent: 'overspend', meta, head: 'Nowhere. Every category is at or under your usual.', body: `Compared with your average over the previous ${prev.length} month${prev.length === 1 ? '' : 's'}.`, split: splitOf(month, `${label(key)} by category`), facts: [{ label: 'Spent', value: inr(spent) }, { label: 'Usual', value: inr(prev.reduce((a, k) => a + sum(inMonth(txs, k), 'expense'), 0) / prev.length) }, { label: 'Categories', value: String(now_.length) }] };
    }
    const biggest = month.filter((t) => t.type === 'expense' && (t.category_name ?? 'Uncategorised') === worst.label).sort((a, b) => b.amount - a.amount)[0];
    return {
      ...base,
      intent: 'overspend',
      meta,
      head: `${worst.label}, at ${inr(worst.amount)}.`,
      body: `That's ${inr(worst.over)} over your ${prev.length}-month average of ${inr(worst.usual)}.${biggest ? ` The biggest single one was ${biggest.description || worst.label} for ${inr(biggest.amount)} on ${Number(biggest.date.slice(8))} ${SHORT[Number(biggest.date.slice(5, 7)) - 1]}.` : ''}`,
      split: splitOf(month, `${label(key)} by category`),
      facts: [
        { label: worst.label, value: inr(worst.amount) },
        { label: 'Your usual', value: inr(worst.usual) },
        { label: 'Over by', value: inr(worst.over) },
      ],
    };
  }

  // How much did I save?
  if (/\b(save|saved|saving|savings)\b/.test(q)) {
    const net = income - spent;
    return {
      ...base,
      intent: 'saved',
      meta,
      head: income === 0 ? `No income recorded for ${label(key)}.` : net >= 0 ? `${inr(net)}, ${pct(net / income)} of your income.` : `Nothing: you spent ${inr(-net)} more than you earned.`,
      body: income === 0 ? 'Add income for that month to see your savings rate.' : `You earned ${inr(income)} and spent ${inr(spent)} in ${label(key)}.`,
      split: splitOf(month, `${label(key)} spending by category`),
      facts: [
        { label: 'Income', value: inr(income) },
        { label: 'Spent', value: inr(spent) },
        { label: 'Savings rate', value: income ? pct(Math.max(net, 0) / income) : '–' },
      ],
    };
  }

  // How much on <category>?
  const cat = categories.find((c) => new RegExp(`\\b${c.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(q));
  if (cat) {
    const txc = month.filter((t) => t.type === 'expense' && t.category_name === cat);
    const total = txc.reduce((a, t) => a + t.amount, 0);
    const top = [...txc].sort((a, b) => b.amount - a.amount).slice(0, 3);
    return {
      ...base,
      intent: 'category',
      meta,
      head: `${inr(total)} on ${cat} in ${label(key)}.`,
      body: total === 0 ? `No ${cat} spending recorded that month.` : `That's ${spent ? pct(total / spent) : '0%'} of everything you spent, across ${txc.length} payment${txc.length === 1 ? '' : 's'}.`,
      facts: top.map((t) => ({ label: `${t.description || cat} · ${Number(t.date.slice(8))} ${SHORT[Number(t.date.slice(5, 7)) - 1]}`, value: inr(t.amount) })),
    };
  }

  // Where did my money go?
  if (/\b(where|go|went|spend|spent|spending|breakdown)\b/.test(q)) {
    const split = splitOf(month, `${label(key)} by category`);
    const top2 = split?.parts.filter((p) => p.label !== 'Other').slice(0, 2) ?? [];
    return {
      ...base,
      intent: 'where',
      meta,
      head: spent === 0 ? `No spending recorded for ${label(key)}.` : top2.length === 2 ? `${top2[0].label} and ${top2[1].label} took ${top2[0].pct + top2[1].pct}% of it.` : `${top2[0].label} took ${top2[0].pct}% of it.`,
      body: spent === 0 ? 'Add some transactions for that month and ask again.' : `You spent ${inr(spent)} across ${month.filter((t) => t.type === 'expense').length} payments in ${label(key)}.`,
      split,
      facts: [
        { label: 'Spent', value: inr(spent) },
        { label: 'Income', value: inr(income) },
        { label: 'Payments', value: String(month.filter((t) => t.type === 'expense').length) },
      ],
    };
  }

  return {
    ...base,
    intent: 'unknown',
    meta: 'Kosh answers a few kinds of question',
    head: "I can't answer that one yet.",
    body: 'Try asking where your money went, where you overspent, what is left this month, how much you saved, how much you spent on a category, or whether you can afford an amount.',
    facts: [],
  };
}
