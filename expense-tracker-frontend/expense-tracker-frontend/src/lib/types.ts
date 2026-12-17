export type TxType = 'income' | 'expense';

export interface User {
  id: number;
  email: string;
  name: string | null;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  transaction_count?: number;
}

export interface Transaction {
  id: number;
  amount: number;
  type: TxType;
  description: string | null;
  date: string;
  category_id: number | null;
  category_name: string | null;
  source?: 'manual' | 'sms';
}

export interface Sums {
  income: number;
  expense: number;
  net: number;
  savingsRate: number | null;
}

export interface CashFlowBucket {
  key: string;
  label: string;
  start: string;
  end: string;
  income: number;
  expense: number;
}

export interface DashboardData {
  months: 1 | 6 | 12;
  range: { start: string; end: string };
  period: Sums;
  previous: Sums;
  cashFlow: CashFlowBucket[];
  categoryBreakdown: { id: number | null; name: string; total: number }[];
  recent: Transaction[];
  averages: { monthsCounted: number; income: number; expense: number };
  transactionCount: number;
}

export interface AssistantAnswer {
  question: string;
  intent: string;
  meta: string;
  head: string;
  body: string;
  split?: { title: string; parts: { label: string; amount: number; pct: number }[] };
  facts: { label: string; value: string }[];
  suggestions: string[];
}

export interface Quote {
  symbol: string;
  name: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  dayHigh: number | null;
  dayLow: number | null;
  currency: string;
  marketTime: number | null;
}

export interface MarketOverview {
  status: { open: boolean; label: string };
  indices: Quote[];
  stocks: Quote[];
  gainers: Quote[];
  losers: Quote[];
  unavailable: string[];
  source: string;
  fetchedAt: string;
}

export interface ParsedSms {
  amount: number;
  type: TxType;
  date: string;
  counterparty: string | null;
  account: string | null;
  reference: string | null;
  suggestedCategory: string | null;
  description: string;
  externalRef: string;
  confidence: 'high' | 'medium';
  raw: string;
  categoryId: number | null;
  alreadyImported: boolean;
}
