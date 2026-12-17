import { describe, expect, it } from 'vitest';
import { findDate, isParsed, parseMany, parseSms } from '../services/smsParser';

const today = new Date(2026, 11, 17); // 17 Dec 2026

const parse = (s: string) => {
  const r = parseSms(s, today);
  if (!isParsed(r)) throw new Error(`expected a transaction, got skipped: ${r.reason}`);
  return r;
};

describe('parseSms: debits', () => {
  it('reads a UPI debit with a VPA', () => {
    const r = parse('Rs.486.00 debited from A/c XX1234 on 16-12-26 to VPA swiggy@icici UPI Ref No 634512345678. Not you? Call 1800');
    expect(r).toMatchObject({ amount: 486, type: 'expense', date: '2026-12-16', counterparty: 'swiggy', account: '1234', reference: '634512345678', suggestedCategory: 'Food' });
  });

  it('reads a card spend and ignores the available limit', () => {
    const r = parse('Spent INR 2,199.00 on HDFC Bank Credit Card xx5678 at AMAZON on 2026-12-11. Avl Limit: INR 1,45,000.00');
    expect(r).toMatchObject({ amount: 2199, type: 'expense', date: '2026-12-11', counterparty: 'AMAZON', suggestedCategory: 'Shopping' });
  });

  it('reads "Sent Rs" UPI messages', () => {
    const r = parse('Sent Rs.500.00 From HDFC Bank A/C *1234 To Namma Metro On 14/12/26 Ref 512345678901 Not You? Call 18002586161');
    expect(r).toMatchObject({ amount: 500, type: 'expense', date: '2026-12-14', counterparty: 'Namma Metro', suggestedCategory: 'Travel' });
  });

  it('reads an ATM withdrawal with a month-name date', () => {
    const r = parse('Your A/c XXXXX1234 is debited for Rs 2,000 on 05-Dec-26. Info: ATM WDL. Avl Bal Rs 12,345.50');
    expect(r).toMatchObject({ amount: 2000, type: 'expense', date: '2026-12-05' });
  });

  it('does not take the balance as the amount when the balance comes first', () => {
    const r = parse('Avl Bal Rs 9,000.00. Rs 1,240 debited for BESCOM electricity on 12/12/2026');
    expect(r.amount).toBe(1240);
    expect(r.suggestedCategory).toBe('Bills');
  });
});

describe('parseSms: credits', () => {
  it('reads a salary credit', () => {
    const r = parse('INR 40,000.00 credited to your A/c XX1234 on 15/12/2026 by NEFT from ACME TECHNOLOGIES PVT LTD SALARY DEC');
    expect(r).toMatchObject({ amount: 40000, type: 'income', date: '2026-12-15', suggestedCategory: 'Salary' });
  });

  it('reads a UPI credit', () => {
    const r = parse('Received Rs.1500.00 in your a/c XX1234 from RAHUL SHARMA via UPI on 10-12-2026. UPI Ref 123456789012');
    expect(r).toMatchObject({ amount: 1500, type: 'income', counterparty: 'RAHUL SHARMA' });
  });

  it('does not mistake "Credit Card" for money coming in', () => {
    expect(parse('Rs 349 spent on your SBI Credit Card ending 4321 at NETFLIX on 10/12/26').type).toBe('expense');
  });
});

describe('parseSms: skips what is not a transaction', () => {
  it.each([
    ['123456 is your OTP for a txn of Rs 500 at AMAZON. Do not share it.', /OTP/],
    ['Your credit card bill of Rs 12,000 is due on 20-12-2026. Pay now.', /reminder/],
    ['RAHUL has requested money of Rs 200 from you on UPI.', /request/],
    ['Your transaction of Rs 999 at FLIPKART has been declined.', /declined/i],
    ['Rs 1,499 will be debited on 25-12-2026 towards your SIP mandate.', /scheduled/i],
    ['You are eligible for a pre-approved loan of Rs 5,00,000. Apply now!', /Promotional/],
    ['Hi, see you at 5?', /amount/],
  ])('%s', (msg, reason) => {
    const r = parseSms(msg, today);
    expect(isParsed(r)).toBe(false);
    if (!isParsed(r)) expect(r.reason).toMatch(reason);
  });
});

describe('parseSms: dates and references', () => {
  it('uses today when there is no date, and never a future date', () => {
    expect(parse('Rs 50 debited from a/c 1234 to CHAI POINT').date).toBe('2026-12-17');
    expect(parse('Rs 50 debited from a/c 1234 on 30-12-2026 to CHAI POINT').date).toBe('2026-12-17');
  });

  it('gives the same message the same external ref, so it is imported once', () => {
    const a = parse('Rs.486.00 debited from A/c XX1234 on 16-12-26 to VPA swiggy@icici UPI Ref No 634512345678');
    const b = parse('Rs.486.00   debited from A/c XX1234 on 16-12-26 to VPA swiggy@icici UPI Ref No 634512345678');
    expect(a.externalRef).toBe(b.externalRef);
    expect(a.externalRef).toMatch(/^sms:[a-f0-9]{32}$/);
  });

  it('reads day-first dates', () => {
    expect(findDate('on 03/04/2026')).toBe('2026-04-03');
    expect(findDate('on 3 Apr 2026')).toBe('2026-04-03');
    expect(findDate('on 31/02/2026')).toBeNull();
  });
});

it('parseMany splits on blank lines and reports skipped messages', () => {
  const { parsed, skipped } = parseMany(
    'Rs 100 debited from a/c 1234 to ZOMATO on 01-12-26\n\n123456 is your OTP\n\n\nINR 500 credited to a/c 1234 from MOM on 02-12-26',
    today,
  );
  expect(parsed.map((p) => p.amount)).toEqual([100, 500]);
  expect(skipped).toHaveLength(1);
});
