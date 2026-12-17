const inrFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const inr2Fmt = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹1,48,600 (Indian digit grouping). */
export const inr = (n: number) => `${n < 0 ? '−' : ''}₹${inrFmt.format(Math.abs(Math.round(n)))}`;
/** ₹1,48,600.50 */
export const inr2 = (n: number) => `${n < 0 ? '−' : ''}₹${inr2Fmt.format(Math.abs(n))}`;
/** 25,391.44 (no currency sign; for index levels and prices). */
export const num2 = (n: number) => inr2Fmt.format(n);

/** Short Indian form: ₹950, ₹12.4k, ₹3.2 L, ₹1.45 Cr. */
export function inrShort(n: number): string {
  const a = Math.abs(n);
  const s = n < 0 ? '−' : '';
  if (a >= 1e7) return `${s}₹${trim(a / 1e7, 2)} Cr`;
  if (a >= 1e5) return `${s}₹${trim(a / 1e5, 2)} L`;
  if (a >= 1e3) return `${s}₹${trim(a / 1e3, 1)}k`;
  return `${s}₹${Math.round(a)}`;
}
const trim = (n: number, d: number) => String(Number(n.toFixed(d)));

/** Axis label without the rupee sign: 90k, 1.5 L, 2 Cr. */
export const axisShort = (n: number) => inrShort(n).replace('₹', '');

export const pct = (n: number, digits = 1) => `${(n * 100).toFixed(digits)}%`;

/** +8.4% / −2.1% */
export const signedPct = (n: number, digits = 1) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(digits)}%`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2026-12-16" -> "Dec 16" (adds the year if it is not this year). */
export function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}${y !== new Date().getFullYear() ? `, ${y}` : ''}`;
}

export const monthYear = (d = new Date()) => `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;

export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function greeting(d = new Date()): string {
  const h = d.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/** A tidy upper bound for a chart axis: 87,000 -> 90,000. */
export function niceMax(n: number): number {
  if (n <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(n));
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  return (steps.find((s) => s * mag >= n) ?? 10) * mag;
}

/** Only follow same-site paths after login, so a crafted ?next= can't send people elsewhere. */
export const safeNext = (next: string | null) => (next && /^\/(?![/\\])/.test(next) ? next : '/app');
