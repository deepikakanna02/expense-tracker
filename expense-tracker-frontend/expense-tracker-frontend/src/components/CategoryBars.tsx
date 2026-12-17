import { Link } from 'react-router-dom';
import { inr } from '../lib/format';

interface Item {
  id: number | null;
  name: string;
  total: number;
}

/** Ranked horizontal bars: one hue, length carries the value. */
export default function CategoryBars({ items, limit = 6, linkTo }: { items: Item[]; limit?: number; linkTo?: (item: Item) => string }) {
  const total = items.reduce((a, c) => a + c.total, 0);
  const top = items.slice(0, limit);
  const rest = items.slice(limit).reduce((a, c) => a + c.total, 0);
  const rows = rest > 0 ? [...top, { id: -1, name: 'Everything else', total: rest }] : top;
  const max = Math.max(...rows.map((r) => r.total), 1);
  return (
    <ul className="k-bars" aria-label="Spending by category">
      {rows.map((c) => (
        <li key={`${c.id}-${c.name}`}>
          <div className="k-bars-row">
            {linkTo && c.id !== -1 ? <Link to={linkTo(c)}>{c.name}</Link> : <span>{c.name}</span>}
            <span>
              <span className="k-bars-pct">{total ? Math.round((c.total / total) * 100) : 0}%</span>
              {inr(c.total)}
            </span>
          </div>
          <div className="k-track" aria-hidden="true">
            <div style={{ width: `${((c.total / max) * 100).toFixed(1)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
