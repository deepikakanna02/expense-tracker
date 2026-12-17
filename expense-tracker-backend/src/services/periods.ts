import { isoDate } from '../utils/validate';

export interface Bucket {
  key: string;
  label: string;
  start: string; // inclusive YYYY-MM-DD
  end: string; // inclusive YYYY-MM-DD
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const monthStart = (y: number, m: number) => new Date(y, m, 1);
const monthEnd = (y: number, m: number) => new Date(y, m + 1, 0);

/**
 * Chart buckets for a dashboard period, ending with the current month.
 * 1 month is split into weeks of the month; 6 and 12 months are split by month.
 */
export function periodBuckets(months: 1 | 6 | 12, now = new Date()): Bucket[] {
  const y = now.getFullYear();
  const m = now.getMonth();
  if (months === 1) {
    const last = monthEnd(y, m).getDate();
    const buckets: Bucket[] = [];
    for (let d = 1; d <= last; d += 7) {
      const to = Math.min(d + 6, last);
      buckets.push({
        key: `w${buckets.length + 1}`,
        label: `${d}–${to} ${MONTHS[m]}`,
        start: isoDate(new Date(y, m, d)),
        end: isoDate(new Date(y, m, to)),
      });
    }
    return buckets;
  }
  const buckets: Bucket[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const s = monthStart(y, m - i);
    const e = monthEnd(s.getFullYear(), s.getMonth());
    buckets.push({
      key: isoDate(s).slice(0, 7),
      label: MONTHS[s.getMonth()],
      start: isoDate(s),
      end: isoDate(e),
    });
  }
  return buckets;
}

/** The same-length period immediately before the one these buckets cover. */
export function previousRange(months: 1 | 6 | 12, now = new Date()): { start: string; end: string } {
  const y = now.getFullYear();
  const m = now.getMonth();
  return { start: isoDate(monthStart(y, m - 2 * months + 1)), end: isoDate(monthEnd(y, m - months)) };
}

export const monthName = (key: string) => {
  const [y, m] = key.split('-').map(Number);
  return `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]} ${y}`;
};
