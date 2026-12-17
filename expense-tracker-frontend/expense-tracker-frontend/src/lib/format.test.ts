import { describe, expect, it } from 'vitest';
import { greeting, inr, inrShort, niceMax, safeNext, signedPct } from './format';

describe('rupee formatting', () => {
  it('uses Indian digit grouping', () => {
    expect(inr(148600)).toBe('₹1,48,600');
    expect(inr(12345678)).toBe('₹1,23,45,678');
    expect(inr(-2140)).toBe('−₹2,140');
  });

  it('shortens to k, lakh and crore', () => {
    expect(inrShort(950)).toBe('₹950');
    expect(inrShort(12_400)).toBe('₹12.4k');
    expect(inrShort(320_000)).toBe('₹3.2 L');
    expect(inrShort(14_500_000)).toBe('₹1.45 Cr');
  });

  it('signs percentages with a real minus', () => {
    expect(signedPct(8.44)).toBe('+8.4%');
    expect(signedPct(-2.1)).toBe('−2.1%');
    expect(signedPct(0)).toBe('0.0%');
  });

  it('rounds axis maxima up to a tidy number', () => {
    expect(niceMax(87_000)).toBe(100_000);
    expect(niceMax(0)).toBe(1);
  });

  it('greets by time of day', () => {
    expect(greeting(new Date(2026, 0, 1, 9))).toBe('Good morning');
    expect(greeting(new Date(2026, 0, 1, 14))).toBe('Good afternoon');
    expect(greeting(new Date(2026, 0, 1, 20))).toBe('Good evening');
  });
});

describe('safeNext', () => {
  it('keeps same-site paths', () => {
    expect(safeNext('/app/fire')).toBe('/app/fire');
  });

  it('rejects anything that could leave the site', () => {
    for (const bad of ['//evil.example', '/\\evil.example', 'https://evil.example', 'javascript:alert(1)', '', null]) {
      expect(safeNext(bad)).toBe('/app');
    }
  });
});
