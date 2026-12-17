import { useState } from 'react';
import { axisShort, inr, niceMax } from '../lib/format';
import type { CashFlowBucket } from '../lib/types';

/** Income vs spending bars with a glass tooltip. Bars are buttons so keyboard users get the tooltip too. */
export default function CashFlowChart({ data, longLabel }: { data: CashFlowBucket[]; longLabel: (b: CashFlowBucket) => string }) {
  const [sel, setSel] = useState(() => Math.max(data.length - 1, 0));
  const active = data[Math.min(sel, data.length - 1)];
  const max = niceMax(Math.max(...data.flatMap((d) => [d.income, d.expense]), 0));
  const ticks = [max, (max * 2) / 3, max / 3, 0];
  const cols = `repeat(${data.length}, minmax(0, 1fr))`;
  const peak = data.reduce((a, b) => (b.expense > a.expense ? b : a), data[0]);
  const label =
    `Income and spending by ${data.length > 6 || data[0]?.key.startsWith('w') ? 'period' : 'month'}. ` +
    data.map((d) => `${d.label}: income ${inr(d.income)}, spent ${inr(d.expense)}`).join('; ') +
    (peak ? `. Spending was highest in ${peak.label} at ${inr(peak.expense)}.` : '');

  const tipLeft = ((sel < data.length - 2 ? sel + 0.85 : sel + 0.15) / data.length) * 100;

  return (
    <div className="k-cf">
      <div className="k-cf-axis" aria-hidden="true">
        {ticks.map((t, i) => (
          <span key={i}>{axisShort(t)}</span>
        ))}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="k-cf-plot" role="img" aria-label={label} style={{ gridTemplateColumns: cols }} onMouseLeave={() => setSel(data.length - 1)}>
          {data.map((d, i) => (
            <button
              key={d.key}
              type="button"
              className="k-cf-col"
              style={{ opacity: sel === i ? 1 : 0.35 }}
              aria-label={`${longLabel(d)}: income ${inr(d.income)}, spent ${inr(d.expense)}`}
              onMouseEnter={() => setSel(i)}
              onFocus={() => setSel(i)}
            >
              <span className="k-cf-bar inc" style={{ height: `${(d.income / max) * 100}%` }} />
              <span className="k-cf-bar exp" style={{ height: `${(d.expense / max) * 100}%` }} />
            </button>
          ))}
          {active && (
            <div
              key={active.key}
              className="k-tip k-glass"
              aria-hidden="true"
              style={{ left: `${tipLeft}%`, transform: sel < data.length - 2 ? 'translateX(8px)' : 'translateX(calc(-100% - 8px))' }}
            >
              <p className="k-tip-title">{longLabel(active)}</p>
              <p>
                <span>Income</span>
                <span>{inr(active.income)}</span>
              </p>
              <p>
                <span>Spent</span>
                <span>{inr(active.expense)}</span>
              </p>
              <p className="k-tip-total">
                <span>Net</span>
                <span>{inr(active.income - active.expense)}</span>
              </p>
            </div>
          )}
        </div>
        <div className="k-cf-labels" aria-hidden="true" style={{ gridTemplateColumns: cols }}>
          {data.map((d) => (
            <span key={d.key} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {d.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
