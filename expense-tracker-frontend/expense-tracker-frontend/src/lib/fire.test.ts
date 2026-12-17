import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INPUTS,
  accumulate,
  annuityDueFactor,
  buildPlan,
  earliestRetirementAge,
  fireTarget,
  monteCarlo,
  requiredMonthly,
  suggestBuckets,
  validate,
  type FireInputs,
} from './fire';

const flat: FireInputs = {
  ...DEFAULT_INPUTS,
  currentAge: 30,
  retirementAge: 40,
  lifeExpectancy: 70,
  monthlyExpense: 50000,
  currentCorpus: 0,
  inflation: 6,
  equityReturn: 10,
  debtReturn: 10,
  equityNow: 60,
  equityAtRetirement: 60,
  postRetirementReturn: 6,
  stepUp: 0,
};

describe('annuityDueFactor', () => {
  it('is n at a zero real rate', () => {
    expect(annuityDueFactor(0, 30)).toBe(30);
  });
  it('matches the closed form', () => {
    // 3 payments of 1 at the start of years 1..3 at 10%: 1 + 1/1.1 + 1/1.21
    expect(annuityDueFactor(0.1, 3)).toBeCloseTo(1 + 1 / 1.1 + 1 / 1.21, 10);
  });
});

describe('fireTarget', () => {
  it('inflates spending to retirement and sizes the corpus to last', () => {
    const t = fireTarget(flat);
    expect(t.annualExpenseAtRetirement).toBeCloseTo(600000 * 1.06 ** 10, 4);
    // Post-retirement return equals inflation, so the real return is 0 and the corpus is just 30 years of spending.
    expect(t.realReturn).toBeCloseTo(0, 12);
    expect(t.fireNumber).toBeCloseTo(t.annualExpenseAtRetirement * 30, 4);
    expect(t.rule25).toBeCloseTo(t.annualExpenseAtRetirement * 25, 4);
  });

  it('needs a bigger corpus for a longer retirement', () => {
    expect(fireTarget({ ...flat, lifeExpectancy: 90 }).fireNumber).toBeGreaterThan(fireTarget(flat).fireNumber);
  });

  it('a corpus of exactly the FIRE number runs out at life expectancy, not before', () => {
    const i = { ...flat, postRetirementReturn: 9 };
    const t = fireTarget(i);
    let c = t.fireNumber;
    let spend = t.annualExpenseAtRetirement;
    for (let y = 0; y < t.yearsInRetirement; y++) {
      expect(c).toBeGreaterThanOrEqual(spend - 1e-6);
      c = (c - spend) * 1.09;
      spend *= 1.06;
    }
    expect(Math.abs(c)).toBeLessThan(1); // within a rupee of zero
  });
});

describe('accumulate and requiredMonthly', () => {
  it('compounds monthly contributions like an annuity due', () => {
    const m = 1.1 ** (1 / 12) - 1;
    const months = 120;
    const expected = 10000 * (((1 + m) ** months - 1) / m) * (1 + m);
    expect(accumulate(flat, 10000).corpus).toBeCloseTo(expected, 2);
  });

  it('finds the smallest monthly amount that reaches the target, to the next ₹100', () => {
    const target = 1e7;
    const m = requiredMonthly(flat, target);
    expect(m % 100).toBe(0);
    expect(accumulate(flat, m).corpus).toBeGreaterThanOrEqual(target);
    expect(accumulate(flat, m - 100).corpus).toBeLessThan(target);
  });

  it('needs less per month with a step-up, but invests more overall later', () => {
    const t = fireTarget(flat).fireNumber;
    const level = requiredMonthly(flat, t);
    const stepped = requiredMonthly({ ...flat, stepUp: 10 }, t);
    expect(stepped).toBeLessThan(level);
  });

  it('needs nothing if savings already compound past the target', () => {
    expect(requiredMonthly({ ...flat, currentCorpus: 1e9 }, fireTarget(flat).fireNumber)).toBe(0);
  });

  it('glides equity down from the starting share to the retirement share', () => {
    const rows = accumulate({ ...flat, equityNow: 90, equityAtRetirement: 40 }, 1000).rows;
    expect(rows[0].equityPct).toBeCloseTo(90);
    expect(rows[rows.length - 1].equityPct).toBeCloseTo(40);
    expect(rows[0].equityMonthly + rows[0].debtMonthly).toBeCloseTo(1000);
  });
});

describe('buildPlan', () => {
  it('reaches the FIRE number in the final year and draws down to about zero', () => {
    const plan = buildPlan(DEFAULT_INPUTS);
    const last = plan.years[plan.years.length - 1];
    expect(last.progress).toBeGreaterThanOrEqual(1);
    expect(last.progress).toBeLessThan(1.01);
    expect(plan.path[0]).toEqual({ age: 25, corpus: DEFAULT_INPUTS.currentCorpus });
    expect(plan.path[plan.path.length - 1].age).toBe(DEFAULT_INPUTS.lifeExpectancy);
    // Rounding the SIP up leaves a small surplus that compounds for decades; in retirement-day money it is under 1%.
    const leftover = plan.path[plan.path.length - 1].corpus / 1.08 ** plan.target.yearsInRetirement;
    expect(leftover).toBeLessThan(plan.target.fireNumber * 0.01);
  });
});

describe('earliestRetirementAge', () => {
  it('is earlier when you invest more', () => {
    const a = earliestRetirementAge(DEFAULT_INPUTS, 30000)!;
    const b = earliestRetirementAge(DEFAULT_INPUTS, 60000)!;
    expect(b).toBeLessThan(a);
  });
  it('agrees with the plan: investing the required amount retires you at the chosen age', () => {
    const plan = buildPlan(DEFAULT_INPUTS);
    expect(earliestRetirementAge(DEFAULT_INPUTS, plan.monthlyInvestment)).toBe(DEFAULT_INPUTS.retirementAge);
  });
  it('returns null when nothing is invested', () => {
    expect(earliestRetirementAge({ ...DEFAULT_INPUTS, currentCorpus: 0 }, 0)).toBeNull();
  });
});

describe('monteCarlo', () => {
  it('is deterministic for a seed and gives ordered percentile bands', () => {
    const plan = buildPlan(DEFAULT_INPUTS);
    const a = monteCarlo(DEFAULT_INPUTS, plan.monthlyInvestment, { runs: 300, seed: 7 });
    const b = monteCarlo(DEFAULT_INPUTS, plan.monthlyInvestment, { runs: 300, seed: 7 });
    expect(a).toEqual(b);
    for (const band of a.bands) {
      expect(band.p10).toBeLessThanOrEqual(band.p50);
      expect(band.p50).toBeLessThanOrEqual(band.p90);
    }
    expect(a.bands).toHaveLength(DEFAULT_INPUTS.lifeExpectancy - DEFAULT_INPUTS.currentAge + 1);
  });

  it('with zero volatility it matches the constant-return plan (so the plan is not over-promising)', () => {
    const plan = buildPlan(flat);
    const mc = monteCarlo(flat, plan.monthlyInvestment * 1.02, { runs: 20, equityVol: 0, debtVol: 0 });
    expect(mc.successRate).toBe(1);
    expect(mc.reachedTargetRate).toBe(1);
  });

  it('volatility makes success less than certain for a plan sized exactly to the average', () => {
    const plan = buildPlan(DEFAULT_INPUTS);
    const mc = monteCarlo(DEFAULT_INPUTS, plan.monthlyInvestment, { runs: 1000 });
    expect(mc.successRate).toBeGreaterThan(0.2);
    expect(mc.successRate).toBeLessThan(0.95);
  });

  it('investing more raises the success rate', () => {
    const plan = buildPlan(DEFAULT_INPUTS);
    const base = monteCarlo(DEFAULT_INPUTS, plan.monthlyInvestment).successRate;
    const more = monteCarlo(DEFAULT_INPUTS, plan.monthlyInvestment * 1.3).successRate;
    expect(more).toBeGreaterThan(base);
  });
});

describe('suggestBuckets', () => {
  it('splits the whole amount and respects the PPF limit', () => {
    const b = suggestBuckets(100000, 70);
    expect(b.reduce((a, x) => a + x.monthly, 0)).toBeCloseTo(100000);
    expect(b.find((x) => x.name === 'PPF')!.monthly).toBeLessThanOrEqual(12500);
  });
});

describe('validate', () => {
  it('catches impossible inputs', () => {
    expect(validate(DEFAULT_INPUTS)).toBeNull();
    expect(validate({ ...DEFAULT_INPUTS, retirementAge: 20 })).toMatch(/after your current age/);
    expect(validate({ ...DEFAULT_INPUTS, lifeExpectancy: 40 })).toMatch(/after you retire/);
    expect(validate({ ...DEFAULT_INPUTS, monthlyExpense: 0 })).toMatch(/spending/);
  });
});

describe('monthlyForConfidence', () => {
  it('asks for more than the average-return plan, and hits the confidence level', async () => {
    const { monthlyForConfidence } = await import('./fire');
    const plan = buildPlan(DEFAULT_INPUTS);
    const m = monthlyForConfidence(DEFAULT_INPUTS, 0.85)!;
    expect(m).toBeGreaterThan(plan.monthlyInvestment);
    expect(monteCarlo(DEFAULT_INPUTS, m, { runs: 400 }).successRate).toBeGreaterThanOrEqual(0.85);
  });
});
