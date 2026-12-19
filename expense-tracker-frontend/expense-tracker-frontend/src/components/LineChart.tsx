import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export interface Series {
  key: string;
  label: string;
  color: string;
  values: (number | null)[];
  width?: number;
  dashed?: boolean;
  area?: boolean;
}

interface Props {
  xs: number[];
  series: Series[];
  /** Optional shaded band between two value arrays (e.g. 10th–90th percentile). */
  band?: { lower: number[]; upper: number[]; color: string; label: string };
  /** Horizontal reference line. */
  target?: { value: number; label: string; color: string };
  /** Vertical marker at an x value. */
  marker?: { x: number; label: string };
  height?: number;
  formatX: (x: number) => string;
  formatY: (y: number) => string;
  formatYAxis?: (y: number) => string;
  ariaLabel: string;
  tooltip: (index: number) => ReactNode;
  yMin?: number;
}

const PAD = { l: 52, r: 16, t: 14, b: 28 };

/** Small dependency-free SVG line chart with a crosshair tooltip. */
export default function LineChart({ xs, series, band, target, marker, height = 260, formatX, formatY, formatYAxis, ariaLabel, tooltip, yMin }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const H = height;
  // Draw at the real pixel width so labels stay the same size on any screen.
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { x, y, yTicks, xTicks } = useMemo(() => {
    const all = [...series.flatMap((s) => s.values.filter((v): v is number => v !== null)), ...(band?.upper ?? []), ...(target ? [target.value] : [])];
    const lo = yMin ?? Math.min(...all);
    const hi = Math.max(...all);
    const span = hi - lo || Math.abs(hi) || 1;
    const step = niceStep((span * 1.16) / 4);
    const bottom = yMin ?? Math.floor((lo - span * 0.08) / step) * step;
    const top = Math.ceil((hi + span * 0.04) / step) * step;
    const x0 = xs[0];
    const x1 = xs[xs.length - 1];
    const x = (v: number) => PAD.l + ((v - x0) / (x1 - x0 || 1)) * (W - PAD.l - PAD.r);
    const y = (v: number) => PAD.t + (1 - (v - bottom) / (top - bottom || 1)) * (H - PAD.t - PAD.b);
    const yTicks: number[] = [];
    for (let t = Math.ceil(bottom / step) * step; t <= top + step * 1e-9; t += step) yTicks.push(t);
    const every = Math.max(1, Math.ceil(xs.length / Math.max(3, Math.floor((W - PAD.l - PAD.r) / 90))));
    const xTicks = xs.filter((_, i) => (i % every === 0 && xs.length - 1 - i >= every * 0.75) || i === xs.length - 1);
    return { x, y, yTicks, xTicks };
  }, [xs, series, band, target, yMin, H, W]);

  const path = (vals: (number | null)[]) => {
    let d = '';
    let pen = false;
    vals.forEach((v, i) => {
      if (v === null) {
        pen = false;
        return;
      }
      d += `${pen ? 'L' : 'M'}${x(xs[i]).toFixed(1)} ${y(v).toFixed(1)} `;
      pen = true;
    });
    return d.trim();
  };

  const onMove = (e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const px = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    xs.forEach((xv, i) => {
      if (Math.abs(x(xv) - px) < Math.abs(x(xs[best]) - px)) best = i;
    });
    setHover(best);
  };

  const hx = hover !== null ? x(xs[hover]) : 0;

  return (
    <div className="k-line-chart" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} style={{ stroke: 'var(--k-chart-grid)' }} />
            <text x={PAD.l - 8} y={y(t) + 3.5} textAnchor="end" fontSize="11.5" style={{ fill: 'var(--k-muted)' }}>
              {(formatYAxis ?? formatY)(t)}
            </text>
          </g>
        ))}
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} style={{ stroke: 'var(--k-chart-axis)' }} />
        {xTicks.map((t) => (
          <text key={t} x={x(t)} y={H - 8} textAnchor="middle" fontSize="11.5" style={{ fill: 'var(--k-muted)' }}>
            {formatX(t)}
          </text>
        ))}
        {band && (
          <path
            d={`${path(band.upper)} ${band.lower
              .map((v, i) => [i, v] as const)
              .reverse()
              .map(([i, v]) => `L${x(xs[i]).toFixed(1)} ${y(v).toFixed(1)}`)
              .join(' ')} Z`}
            style={{ fill: band.color }}
            stroke="none"
          />
        )}
        {target && (
          <g>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(target.value)} y2={y(target.value)} style={{ stroke: target.color }} strokeWidth="1.5" strokeDasharray="4 4" />
            <text x={W - PAD.r} y={y(target.value) - 6} textAnchor="end" fontSize="11.5" fontWeight="600" style={{ fill: target.color }}>
              {target.label}
            </text>
          </g>
        )}
        {marker && (
          <g>
            <line x1={x(marker.x)} x2={x(marker.x)} y1={PAD.t} y2={H - PAD.b} style={{ stroke: 'var(--k-chart-mark)' }} />
            <text x={x(marker.x) + 6} y={PAD.t + 10} fontSize="11.5" fontWeight="600" style={{ fill: 'var(--k-ink-3)' }}>
              {marker.label}
            </text>
          </g>
        )}
        {series.map((s) => (
          <g key={s.key}>
            {s.area && (
              <path
                d={`${path(s.values)} L${x(xs[xs.length - 1])} ${H - PAD.b} L${x(xs[0])} ${H - PAD.b} Z`}
                style={{ fill: s.color }}
                opacity={0.08}
              />
            )}
            <path d={path(s.values)} fill="none" style={{ stroke: s.color }} strokeWidth={s.width ?? 2} strokeDasharray={s.dashed ? '5 4' : undefined} strokeLinejoin="round" strokeLinecap="round" />
          </g>
        ))}
        {hover !== null && (
          <g pointerEvents="none">
            <line x1={hx} x2={hx} y1={PAD.t} y2={H - PAD.b} style={{ stroke: 'var(--k-chart-hair)' }} />
            {series.map((s) =>
              s.values[hover] !== null ? <circle key={s.key} cx={hx} cy={y(s.values[hover]!)} r="4" style={{ fill: s.color, stroke: 'var(--k-chart-ring)' }} strokeWidth="2" /> : null,
            )}
          </g>
        )}
        {/* Hit area larger than the marks */}
        <rect x={PAD.l} y={0} width={W - PAD.l - PAD.r} height={H} fill="transparent" />
      </svg>
      {hover !== null && (
        <div
          className="k-tip k-glass"
          aria-hidden="true"
          style={{
            left: `${(hx / W) * 100}%`,
            transform: hx > W * 0.6 ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)',
            width: 'auto',
            minWidth: 170,
          }}
        >
          {tooltip(hover)}
        </div>
      )}
    </div>
  );
}

/** Round a raw tick step up to 1, 2, 2.5 or 5 times a power of ten. */
function niceStep(raw: number): number {
  if (!(raw > 0)) return 1;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
}
