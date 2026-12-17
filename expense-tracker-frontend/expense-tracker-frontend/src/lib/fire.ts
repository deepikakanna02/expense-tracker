/**
 * FIRE (Financial Independence, Retire Early) planner maths.
 *
 * Everything here is a pure function of the inputs, so the planner is deterministic and unit-tested.
 * Two views are offered:
 *  1. A constant-return plan: what to invest each month, year by year, if returns were steady.
 *  2. A Monte Carlo stress test: the same plan run through 1,000 random sequences of good and bad
 *     years, to show how often it would actually last. Real markets are never steady, so (2) is the
 *     honest check on (1).
 */

export interface FireInputs {
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  /** Monthly spending today, in today's rupees. */
  monthlyExpense: number;
  /** Savings and investments you already have for retirement. */
  currentCorpus: number;
  /** % per year. */
  inflation: number;
  /** Expected long-run nominal return, % per year. */
  equityReturn: number;
  debtReturn: number;
  /** % of the portfolio in equity today, gliding to `equityAtRetirement` by retirement. */
  equityNow: number;
  equityAtRetirement: number;
  /** Nominal return after retiring, % per year. */
  postRetirementReturn: number;
  /** How much the monthly investment grows each year (as income rises), %. */
  stepUp: number;
  /** Optional: take-home pay, used only to show what share of income the plan needs. */
  monthlyIncome: number;
}

export const DEFAULT_INPUTS: FireInputs = {
  currentAge: 25,
  retirementAge: 45,
  lifeExpectancy: 85,
  monthlyExpense: 40000,
  currentCorpus: 200000,
  inflation: 6,
  equityReturn: 12,
  debtReturn: 7,
  equityNow: 80,
  equityAtRetirement: 50,
  postRetirementReturn: 8,
  stepUp: 8,
  monthlyIncome: 0,
};

export interface FireTarget {
  yearsToRetire: number;
  yearsInRetirement: number;
  /** Yearly spending in the first year of retirement (inflated). */
  annualExpenseAtRetirement: number;
  /** Corpus needed so inflation-rising withdrawals last until life expectancy. */
  fireNumber: number;
  /** Same target in today's rupees, for intuition. */
  fireNumberToday: number;
  /** The classic "4% rule" (25x) and a more conservative 3.3% (30x) for comparison. */
  rule25: number;
  rule30: number;
  /** Real (after-inflation) return used in retirement. */
  realReturn: number;
}

export interface PlanYear {
  year: number; // 1-based
  age: number; // age during this year
  equityPct: number;
  expectedReturn: number; // %
  monthlyInvestment: number;
  equityMonthly: number;
  debtMonthly: number;
  investedThisYear: number;
  corpusEnd: number;
  progress: number; // corpusEnd / fireNumber
}

export interface FirePlan {
  target: FireTarget;
  /** First-year monthly investment (it then grows by stepUp each year). */
  monthlyInvestment: number;
  years: PlanYear[];
  totalInvested: number;
  /** Corpus by age from today to life expectancy (accumulation, then drawdown), constant returns. */
  path: { age: number; corpus: number }[];
  alreadyThere: boolean;
}

const pct = (n: number) => n / 100;

export function validate(i: FireInputs): string | null {
  if (!(i.currentAge >= 15 && i.currentAge <= 80)) return 'Current age should be between 15 and 80.';
  if (!(i.retirementAge > i.currentAge)) return 'Retirement age must be after your current age.';
  if (!(i.retirementAge <= 85)) return 'Retirement age should be 85 or less.';
  if (!(i.lifeExpectancy > i.retirementAge)) return 'Plan to an age after you retire.';
  if (!(i.lifeExpectancy <= 110)) return 'Life expectancy should be 110 or less.';
  if (!(i.monthlyExpense > 0)) return 'Enter your monthly spending.';
  if (!(i.currentCorpus >= 0)) return 'Current savings cannot be negative.';
  for (const k of ['inflation', 'equityReturn', 'debtReturn', 'postRetirementReturn', 'stepUp'] as const) {
    if (!(i[k] >= 0 && i[k] <= 30)) return 'Rates should be between 0% and 30%.';
  }
  for (const k of ['equityNow', 'equityAtRetirement'] as const) {
    if (!(i[k] >= 0 && i[k] <= 100)) return 'Equity share should be between 0% and 100%.';
  }
  return null;
}

/** Present value factor of an annuity due: payments at the start of each of n years, growing with inflation. */
export function annuityDueFactor(realRate: number, years: number): number {
  if (years <= 0) return 0;
  if (Math.abs(realRate) < 1e-9) return years;
  return ((1 - Math.pow(1 + realRate, -years)) / realRate) * (1 + realRate);
}

export function fireTarget(i: FireInputs): FireTarget {
  const yearsToRetire = i.retirementAge - i.currentAge;
  const yearsInRetirement = i.lifeExpectancy - i.retirementAge;
  const annualToday = i.monthlyExpense * 12;
  const annualExpenseAtRetirement = annualToday * Math.pow(1 + pct(i.inflation), yearsToRetire);
  const realReturn = (1 + pct(i.postRetirementReturn)) / (1 + pct(i.inflation)) - 1;
  const fireNumber = annualExpenseAtRetirement * annuityDueFactor(realReturn, yearsInRetirement);
  return {
    yearsToRetire,
    yearsInRetirement,
    annualExpenseAtRetirement,
    fireNumber,
    fireNumberToday: fireNumber / Math.pow(1 + pct(i.inflation), yearsToRetire),
    rule25: annualExpenseAtRetirement * 25,
    rule30: annualExpenseAtRetirement * 30,
    realReturn,
  };
}

/** Equity share for year `y` (0-based) of `n` accumulation years: a straight glide path. */
export function equityShare(i: FireInputs, y: number, n: number): number {
  const t = n > 1 ? y / (n - 1) : 1;
  return pct(i.equityNow + (i.equityAtRetirement - i.equityNow) * t);
}

const blended = (i: FireInputs, eq: number) => eq * pct(i.equityReturn) + (1 - eq) * pct(i.debtReturn);

/**
 * Month-by-month accumulation with a given first-year monthly investment.
 * Money is invested at the start of each month and grows at the year's blended return.
 */
export function accumulate(i: FireInputs, firstMonthly: number, years = i.retirementAge - i.currentAge) {
  let corpus = i.currentCorpus;
  const rows: Omit<PlanYear, 'progress'>[] = [];
  let totalInvested = 0;
  for (let y = 0; y < years; y++) {
    const eq = equityShare(i, y, years);
    const r = blended(i, eq);
    const m = Math.pow(1 + r, 1 / 12) - 1;
    const monthly = firstMonthly * Math.pow(1 + pct(i.stepUp), y);
    for (let k = 0; k < 12; k++) corpus = (corpus + monthly) * (1 + m);
    totalInvested += monthly * 12;
    rows.push({
      year: y + 1,
      age: i.currentAge + y,
      equityPct: eq * 100,
      expectedReturn: r * 100,
      monthlyInvestment: monthly,
      equityMonthly: monthly * eq,
      debtMonthly: monthly * (1 - eq),
      investedThisYear: monthly * 12,
      corpusEnd: corpus,
    });
  }
  return { corpus, rows, totalInvested };
}

/** Smallest first-year monthly investment that reaches `target` by retirement (binary search). */
export function requiredMonthly(i: FireInputs, target: number): number {
  if (accumulate(i, 0).corpus >= target) return 0;
  let lo = 0;
  let hi = 1000;
  while (accumulate(i, hi).corpus < target) {
    hi *= 2;
    if (hi > 1e10) return Infinity;
  }
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2;
    if (accumulate(i, mid).corpus >= target) hi = mid;
    else lo = mid;
  }
  return Math.ceil(hi / 100) * 100; // round up to the next ₹100
}

/** Drawdown: withdraw inflation-rising spending at the start of each year, grow the rest. */
function drawdown(i: FireInputs, startCorpus: number, firstYearExpense: number) {
  const out: { age: number; corpus: number }[] = [];
  let c = startCorpus;
  let spend = firstYearExpense;
  for (let age = i.retirementAge; age < i.lifeExpectancy; age++) {
    c = (c - spend) * (1 + pct(i.postRetirementReturn));
    spend *= 1 + pct(i.inflation);
    out.push({ age: age + 1, corpus: Math.max(c, 0) });
  }
  return out;
}

export function buildPlan(i: FireInputs): FirePlan {
  const target = fireTarget(i);
  const monthly = requiredMonthly(i, target.fireNumber);
  const { rows, corpus, totalInvested } = accumulate(i, Number.isFinite(monthly) ? monthly : 0);
  const years = rows.map((r) => ({ ...r, progress: r.corpusEnd / target.fireNumber }));
  const path = [
    { age: i.currentAge, corpus: i.currentCorpus },
    ...rows.map((r) => ({ age: r.age + 1, corpus: r.corpusEnd })),
    ...drawdown(i, corpus, target.annualExpenseAtRetirement),
  ];
  return { target, monthlyInvestment: monthly, years, totalInvested, path, alreadyThere: monthly === 0 };
}

/**
 * Earliest age you could retire if you keep investing `monthly` (growing by stepUp each year).
 * Each candidate age has its own target, because spending inflates and retirement gets longer.
 */
export function earliestRetirementAge(i: FireInputs, monthly: number): number | null {
  if (monthly <= 0 && i.currentCorpus <= 0) return null;
  const last = Math.min(i.lifeExpectancy - 1, 75);
  for (let age = i.currentAge + 1; age <= last; age++) {
    const at = { ...i, retirementAge: age };
    if (accumulate(at, Math.max(monthly, 0)).corpus >= fireTarget(at).fireNumber) return age;
  }
  return null;
}

// ---------- Monte Carlo ----------

/** Deterministic PRNG (mulberry32) so results do not jump around on every render. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normal(rand: () => number) {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

export interface MonteCarloOptions {
  runs?: number;
  seed?: number;
  /** Yearly volatility (standard deviation) of equity and debt returns. Nifty 50 has been around 17–20%. */
  equityVol?: number;
  debtVol?: number;
}

export interface MonteCarloResult {
  runs: number;
  /** Share of runs where money lasted to life expectancy. */
  successRate: number;
  /** Share of runs that had reached the FIRE number by the retirement age. */
  reachedTargetRate: number;
  /** Corpus percentiles by age. */
  bands: { age: number; p10: number; p50: number; p90: number }[];
  /** In failed runs, the median age when money ran out. */
  medianDepletionAge: number | null;
}

/**
 * Runs the plan through random yearly returns: each year's return is drawn from a normal distribution
 * around the expected return with the given volatility. Contributions follow the plan exactly.
 */
export function monteCarlo(i: FireInputs, firstMonthly: number, opts: MonteCarloOptions = {}): MonteCarloResult {
  const runs = opts.runs ?? 1000;
  const eqVol = opts.equityVol ?? 0.18;
  const dVol = opts.debtVol ?? 0.04;
  const rand = rng(opts.seed ?? 42);
  const n = i.retirementAge - i.currentAge;
  const target = fireTarget(i);
  const ages: number[] = [];
  for (let a = i.currentAge; a <= i.lifeExpectancy; a++) ages.push(a);
  const byAge: number[][] = ages.map(() => []);
  let ok = 0;
  let reached = 0;
  const depletion: number[] = [];

  for (let run = 0; run < runs; run++) {
    let c = i.currentCorpus;
    byAge[0].push(c);
    for (let y = 0; y < n; y++) {
      const eq = equityShare(i, y, n);
      const r = Math.max(eq * (pct(i.equityReturn) + eqVol * normal(rand)) + (1 - eq) * (pct(i.debtReturn) + dVol * normal(rand)), -0.9);
      const yearly = firstMonthly * 12 * Math.pow(1 + pct(i.stepUp), y);
      // Contributions arrive through the year: on average they get half a year of growth.
      c = c * (1 + r) + yearly * Math.sqrt(1 + r);
      byAge[y + 1].push(c);
    }
    if (c >= target.fireNumber) reached++;
    let spend = target.annualExpenseAtRetirement;
    let failedAt: number | null = null;
    const eqR = pct(i.equityAtRetirement);
    // In retirement the mix stays at the retirement allocation; its mean is the post-retirement return.
    for (let y = 0; y < target.yearsInRetirement; y++) {
      const shock = eqR * eqVol * normal(rand) + (1 - eqR) * dVol * normal(rand);
      const r = Math.max(pct(i.postRetirementReturn) + shock, -0.9);
      if (c < spend && failedAt === null) failedAt = i.retirementAge + y;
      c = Math.max(c - spend, 0) * (1 + r);
      spend *= 1 + pct(i.inflation);
      byAge[n + y + 1].push(c);
    }
    if (failedAt === null) ok++;
    else depletion.push(failedAt);
  }

  const q = (arr: number[], p: number) => {
    const s = [...arr].sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))];
  };
  depletion.sort((a, b) => a - b);
  return {
    runs,
    successRate: ok / runs,
    reachedTargetRate: reached / runs,
    bands: ages.map((age, k) => ({ age, p10: q(byAge[k], 0.1), p50: q(byAge[k], 0.5), p90: q(byAge[k], 0.9) })),
    medianDepletionAge: depletion.length ? depletion[Math.floor(depletion.length / 2)] : null,
  };
}

// ---------- Where to put the money ----------

export interface Bucket {
  name: string;
  monthly: number;
  note: string;
}

/** PPF allows at most ₹1.5 lakh a year. */
export const PPF_YEARLY_LIMIT = 150000;

/**
 * An illustrative split of the first year's monthly investment across common Indian instruments.
 * Educational, not advice: it shows the shape of a sensible portfolio, not specific funds.
 */
export function suggestBuckets(monthly: number, equityPct: number): Bucket[] {
  const eq = monthly * pct(equityPct);
  const debt = monthly - eq;
  const ppf = Math.min(debt * 0.6, PPF_YEARLY_LIMIT / 12);
  const buckets: Bucket[] = [
    { name: 'Nifty 50 index fund', monthly: eq * 0.6, note: 'Low-cost core: the 50 largest Indian companies.' },
    { name: 'Nifty Next 50 or flexi-cap fund', monthly: eq * 0.25, note: 'Adds the next tier of large companies.' },
    { name: 'Mid-cap index fund', monthly: eq * 0.15, note: 'Higher growth, bigger swings. Keep it a small slice.' },
    { name: 'PPF', monthly: ppf, note: 'Government-backed, tax-free, 15-year lock-in. Limit ₹1.5 lakh a year.' },
    { name: 'EPF/VPF or short-duration debt fund', monthly: debt - ppf, note: 'Steady part of the portfolio; cushions bad equity years.' },
  ];
  return buckets.filter((b) => b.monthly >= 1);
}

/**
 * First-year monthly investment at which the Monte Carlo success rate reaches `confidence`.
 * Uses fewer runs per step (same seed) so the search stays fast; returns null if out of reach.
 */
export function monthlyForConfidence(i: FireInputs, confidence = 0.85, opts: MonteCarloOptions = {}): number | null {
  const o = { runs: 400, ...opts };
  const base = requiredMonthly(i, fireTarget(i).fireNumber);
  if (!Number.isFinite(base)) return null;
  if (monteCarlo(i, 0, o).successRate >= confidence) return 0;
  let lo = 0;
  let hi = Math.max(base, 1000);
  while (monteCarlo(i, hi, o).successRate < confidence) {
    hi *= 1.5;
    if (hi > base * 20 + 1e6) return null;
  }
  for (let k = 0; k < 25; k++) {
    const mid = (lo + hi) / 2;
    if (monteCarlo(i, mid, o).successRate >= confidence) hi = mid;
    else lo = mid;
  }
  return Math.ceil(hi / 100) * 100;
}
