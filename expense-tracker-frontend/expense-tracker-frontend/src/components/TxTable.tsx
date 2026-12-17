import { inr2, shortDate } from '../lib/format';
import type { Transaction } from '../lib/types';
import { EditIcon, TrashIcon } from './Icons';

const BADGES = [
  ['#fdecdf', '#b45309'],
  ['#f1dbe0', '#4a0f1f'],
  ['#e6f0ee', '#0f766e'],
  ['#f1f1ee', '#52524d'],
  ['#fbe7ef', '#be185d'],
  ['#ece9f7', '#5b4bb7'],
];

const badgeFor = (s: string) => BADGES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % BADGES.length];

interface Props {
  rows: Transaction[];
  compact?: boolean;
  onEdit?: (t: Transaction) => void;
  onDelete?: (t: Transaction) => void;
}

export default function TxTable({ rows, compact, onEdit, onDelete }: Props) {
  return (
    <div className="k-table-wrap">
      <table className="k-table" style={{ minWidth: compact ? 460 : 640 }}>
        <thead>
          <tr>
            <th scope="col" style={{ width: compact ? '40%' : '34%' }}>
              Merchant
            </th>
            <th scope="col">Category</th>
            <th scope="col">Date</th>
            {!compact && <th scope="col">Source</th>}
            <th scope="col" className="k-num">
              Amount
            </th>
            {(onEdit || onDelete) && (
              <th scope="col">
                <span className="k-sr">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => {
            const name = t.description || (t.type === 'income' ? 'Income' : 'Payment');
            const [bg, fg] = badgeFor(t.category_name ?? name);
            return (
              <tr key={t.id}>
                <th scope="row">
                  <span className="k-merchant">
                    <span aria-hidden="true" className="k-badge" style={{ background: bg, color: fg }}>
                      {name.charAt(0).toUpperCase()}
                    </span>
                    {name}
                  </span>
                </th>
                <td>{t.type === 'income' && !t.category_name ? 'Income' : (t.category_name ?? 'Uncategorised')}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{shortDate(t.date)}</td>
                {!compact && <td>{t.source === 'sms' ? <span className="k-pill k-pill-maroon">SMS</span> : <span className="k-pill">Manual</span>}</td>}
                <td className="k-num" style={{ color: t.type === 'income' ? '#166534' : undefined }}>
                  {t.type === 'income' ? '+' : '−'}
                  {inr2(t.amount).replace('.00', '')}
                </td>
                {(onEdit || onDelete) && (
                  <td>
                    <span className="k-row-actions">
                      {onEdit && (
                        <button type="button" className="k-icon-btn" aria-label={`Edit ${name}, ${shortDate(t.date)}`} onClick={() => onEdit(t)}>
                          <EditIcon />
                        </button>
                      )}
                      {onDelete && (
                        <button type="button" className="k-icon-btn" aria-label={`Delete ${name}, ${shortDate(t.date)}`} onClick={() => onDelete(t)}>
                          <TrashIcon />
                        </button>
                      )}
                    </span>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
