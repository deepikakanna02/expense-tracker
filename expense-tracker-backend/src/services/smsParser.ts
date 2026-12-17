import crypto from 'crypto';
import { isoDate } from '../utils/validate';

/**
 * Reads Indian bank, card and UPI SMS alerts and pulls out one transaction each.
 * Pure function: no database, no network. Rules are deliberately conservative:
 * anything that looks like an OTP, a reminder, a request or a failed payment is skipped.
 */

export interface ParsedSms {
  amount: number;
  type: 'income' | 'expense';
  date: string;
  counterparty: string | null;
  account: string | null;
  reference: string | null;
  suggestedCategory: string | null;
  description: string;
  externalRef: string;
  confidence: 'high' | 'medium';
  raw: string;
}

export interface SkippedSms {
  raw: string;
  reason: string;
}

const SKIP_RULES: [RegExp, string][] = [
  [/\b(otp|one[\s-]?time[\s-]?password|verification code)\b/i, 'Looks like an OTP'],
  [/\b(is due|due date|due on|due by|min(imum)? amt|minimum amount due|total amt due|bill generated)\b/i, 'Bill reminder, not a payment'],
  [/\b(has requested|requested (money|rs|inr)|collect request|payment request)\b/i, 'Money request, not a payment'],
  [/\b(failed|declined|unsuccessful|could not be processed|reversed? (will|shall))\b/i, 'Failed or declined payment'],
  [/\b(will be (debited|deducted|charged)|is scheduled|auto[\s-]?pay (is )?set)\b/i, 'Future or scheduled payment'],
  [/\b(pre[\s-]?approved|loan offer|apply now|get (a )?loan|eligible for|cashback offer|win|lucky)\b/i, 'Promotional message'],
];

const AMOUNT_RE = /(?:₹|\brs\.?|\binr)\s*([\d,]+(?:\.\d{1,2})?)/gi;

const DEBIT_RE = /\b(debited|debit(?:ed)? for|spent|sent|paid|withdrawn|withdrawal|purchase|deducted|dr\b|txn of|payment of)\b/i;
const CREDIT_RE = /\b(credited|received|deposited|refund(?:ed)?|cashback credited|cr\b|added to)\b/i;

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};

const CATEGORY_KEYWORDS: [RegExp, string][] = [
  [/swiggy|zomato|eatsure|domino|pizza|mcdonald|kfc|starbucks|restaurant|cafe|blinkit|zepto|bigbasket|instamart|dunzo/i, 'Food'],
  [/uber|ola|rapido|irctc|redbus|metro|indigo|air ?india|vistara|makemytrip|goibibo|fastag|petrol|fuel|hpcl|bpcl|iocl|indian ?oil|shell/i, 'Travel'],
  [/amazon|flipkart|myntra|ajio|meesho|nykaa|croma|reliance ?digital|decathlon|ikea|tata ?cliq/i, 'Shopping'],
  [/netflix|spotify|hotstar|prime ?video|sonyliv|zee5|bookmyshow|pvr|inox|youtube/i, 'Entertainment'],
  [/airtel|jio|vodafone|\bvi\b|bsnl|electricity|bescom|tata ?power|adani|mseb|bwssb|gas|broadband|act ?fibernet|recharge|bill ?pay/i, 'Bills'],
  [/apollo|pharm|medplus|1mg|netmeds|hospital|clinic|diagnostic|practo/i, 'Health'],
  [/\brent\b|nobroker|housing/i, 'Rent'],
  [/salary|sal cr|payroll|stipend/i, 'Salary'],
  [/zerodha|groww|upstox|kuvera|coin|mutual ?fund|\bsip\b|nps|ppf|indmoney|smallcase/i, 'Investments'],
];

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

/** First money amount that is not a balance or a limit. */
function findAmount(text: string): number | null {
  AMOUNT_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = AMOUNT_RE.exec(text))) {
    const before = text.slice(Math.max(0, m.index - 22), m.index).toLowerCase();
    // Only the words right before the amount matter: "Avl Bal Rs 9,000. Rs 1,240 debited" keeps 1,240.
    if (/(bal|balance|limit|avl|avbl|available)[\s:.-]*$/.test(before)) {
      continue;
    }
    const n = Number(m[1].replace(/,/g, ''));
    if (Number.isFinite(n) && n > 0) return n;
  }
  return null;
}

function findType(text: string): 'income' | 'expense' | null {
  // "Credit Card" names a product, not a direction.
  const t = text.replace(/credit\s+card/gi, 'card').replace(/debit\s+card/gi, 'card');
  const d = t.search(DEBIT_RE);
  const c = t.search(CREDIT_RE);
  if (d === -1 && c === -1) return null;
  if (d === -1) return 'income';
  if (c === -1) return 'expense';
  // "Rs 500 debited from A/c 1234 and credited to X" is a debit for the reader: the first verb wins.
  return d < c ? 'expense' : 'income';
}

const pad = (n: number) => String(n).padStart(2, '0');
const fullYear = (y: number) => (y < 100 ? 2000 + y : y);

function validDate(y: number, m: number, d: number): string | null {
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** Indian SMS use day-first dates: 12-12-26, 12/12/2026, 12-Dec-26, 12 Dec 2026, also 2026-12-12. */
export function findDate(text: string): string | null {
  let m = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (m) return validDate(+m[1], +m[2], +m[3]);
  m = text.match(/\b(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{2,4})\b/);
  if (m) return validDate(fullYear(+m[3]), +m[2], +m[1]);
  m = text.match(/\b(\d{1,2})[-\s]?([a-z]{3,4})[a-z]*[-\s,]*(\d{2,4})\b/i);
  if (m && MONTHS[m[2].toLowerCase()]) return validDate(fullYear(+m[3]), MONTHS[m[2].toLowerCase()], +m[1]);
  return null;
}

const STOP = /\s+(?:on|via|ref|refno|ref no|upi|imps|neft|rtgs|avl|avbl|available|bal|balance|info|dated|at|for|txn|transaction|-)\b|[.;(]|\s{2,}|$/i;

function takeName(after: string): string | null {
  const cut = after.split(STOP)[0];
  const name = clean(cut.replace(/^[:\s-]+/, ''))
    .replace(/@[\w.]+$/, '') // VPA handle: swiggy@icici -> swiggy
    .replace(/^(vpa|a\/c|ac|acct)\s+/i, '')
    .trim();
  if (!name || /^x*\d+$/i.test(name) || name.length < 2) return null;
  return name.slice(0, 60);
}

function findCounterparty(text: string, type: 'income' | 'expense'): string | null {
  const patterns =
    type === 'expense'
      ? [/\bto\s+(?:vpa\s+)?([^\n]+)/i, /\bat\s+([^\n]+)/i, /\binfo[:\s]+([^\n]+)/i, /\btowards\s+([^\n]+)/i]
      : [/\bfrom\s+(?:vpa\s+)?([^\n]+)/i, /\bby\s+([^\n]+)/i, /\binfo[:\s]+([^\n]+)/i];
  for (const p of patterns) {
    const m = text.match(p);
    if (!m) continue;
    // Skip "from A/c XX1234" / "to your A/c": that is the user's own account.
    if (/^(your\s+)?(a\/c|ac\b|acct|account|card|bank)/i.test(m[1].trim())) continue;
    const name = takeName(m[1]);
    if (name && !/^(your|you)\b/i.test(name)) return name;
  }
  if (/\batm\b/i.test(text)) return 'ATM withdrawal';
  return null;
}

const findAccount = (text: string) =>
  text.match(/(?:a\/c|ac|acct|account|card)[^\d]{0,20}?(?:x+|\*+)?(\d{3,6})\b/i)?.[1] ?? null;

const findReference = (text: string) =>
  text.match(/\b(?:upi\s*ref(?:\s*no)?|ref(?:erence)?(?:\s*no)?|utr|rrn|txn\s*id|txn)[\s.:#-]*([a-z0-9]{6,})/i)?.[1] ?? null;

export function suggestCategory(text: string, type: 'income' | 'expense'): string | null {
  for (const [re, cat] of CATEGORY_KEYWORDS) {
    if (re.test(text)) {
      if (type === 'income' && cat !== 'Salary' && cat !== 'Investments') continue;
      return cat;
    }
  }
  if (/\batm\b/i.test(text)) return 'Other';
  return null;
}

export function parseSms(raw: string, today = new Date()): ParsedSms | SkippedSms {
  const text = clean(raw);
  if (!text) return { raw, reason: 'Empty message' };
  for (const [re, reason] of SKIP_RULES) if (re.test(text)) return { raw, reason };

  const amount = findAmount(text);
  if (amount === null) return { raw, reason: 'No amount found' };
  const type = findType(text);
  if (!type) return { raw, reason: 'Could not tell if money went in or out' };

  const foundDate = findDate(text);
  const todayIso = isoDate(today);
  const date = foundDate && foundDate <= todayIso ? foundDate : todayIso;
  const counterparty = findCounterparty(text, type);
  const reference = findReference(text);
  const account = findAccount(text);
  const suggestedCategory = suggestCategory(`${counterparty ?? ''} ${text}`, type);

  const description =
    counterparty ?? (type === 'income' ? 'Money received' : 'Payment') + (account ? ` · A/c ${account}` : '');
  const externalRef =
    'sms:' +
    crypto
      .createHash('sha256')
      .update(reference ? `${reference}|${amount}|${type}` : text.toLowerCase())
      .digest('hex')
      .slice(0, 32);

  return {
    amount,
    type,
    date,
    counterparty,
    account,
    reference,
    suggestedCategory,
    description,
    externalRef,
    confidence: foundDate && counterparty ? 'high' : 'medium',
    raw: text,
  };
}

export const isParsed = (r: ParsedSms | SkippedSms): r is ParsedSms => 'amount' in r;

/** Splits pasted text into messages: one per blank-line-separated block. */
export function splitMessages(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 200);
}

export function parseMany(text: string, today = new Date()) {
  const parsed: ParsedSms[] = [];
  const skipped: SkippedSms[] = [];
  for (const msg of splitMessages(text)) {
    const r = parseSms(msg, today);
    if (isParsed(r)) parsed.push(r);
    else skipped.push(r);
  }
  return { parsed, skipped };
}
