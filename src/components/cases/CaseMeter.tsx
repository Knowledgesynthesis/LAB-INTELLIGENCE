import { pct } from '@/lib/format';
import { C, logScale, TICK_FONT, useWidth } from '@/components/viz/scales';

interface CaseMeterProps {
  label: string;
  thresholds: Array<{ p: number; label: string }>;
  now: number;
  before?: number;
  note: string;
}

const TICKS = [0.001, 0.01, 0.1, 1];

/** Log-scale probability meter with decision thresholds, used in branching cases. */
export function CaseMeter({ label, thresholds, now, before, note }: CaseMeterProps) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const m = { l: 12, r: 12 };
  const x = logScale(0.001, 1, m.l, width - m.r);
  const clampP = (p: number) => Math.min(1, Math.max(0.001, p));

  // Threshold labels sit above the bar; a label that would overlap its neighbour drops to a second row.
  const charW = 6.3;
  const placed = [...thresholds]
    .sort((a, b) => a.p - b.p)
    .map((t) => {
      const cx = x(t.p);
      const w = t.label.length * charW;
      const anchor: 'start' | 'middle' | 'end' = cx + w / 2 > width - m.r ? 'end' : cx - w / 2 < m.l ? 'start' : 'middle';
      const x0 = anchor === 'start' ? cx : anchor === 'end' ? cx - w : cx - w / 2;
      return { ...t, cx, anchor, x0, x1: x0 + w, row: 0 };
    });
  const rowEnd = [-Infinity, -Infinity];
  for (const t of placed) {
    t.row = t.x0 >= rowEnd[0] + 10 ? 0 : 1;
    rowEnd[t.row] = t.x1;
  }
  const rows = placed.some((t) => t.row === 1) ? 2 : 1;
  const rowY = (r: number) => 13 + r * 16;
  const barY = rowY(rows - 1) + 22;
  const h = barY + 30;
  const nowColor = before !== undefined ? (now < before ? C.neg : C.pos) : C.gray;

  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-ink">{label}</p>
        <p className="tnum text-sm text-ink">
          {before !== undefined && <span className="text-ink-2">{pct(before)} → </span>}
          <strong>{pct(now)}</strong>
        </p>
      </div>
      <div ref={ref} className="mt-2 w-full">
        <svg width={width} height={h} role="img" aria-label={`${label}: ${before !== undefined ? `from ${pct(before)} to ` : ''}${pct(now)}. ${thresholds.map((t) => t.label).join('; ')}.`} className="viz-mark block">
          <rect x={m.l} y={barY - 4} width={width - m.l - m.r} height={8} rx={4} fill="var(--sunken)" />
          {placed.map((t) => (
            <line key={t.label} x1={t.cx} x2={t.cx} y1={rowY(t.row) + 5} y2={barY + 12} stroke={C.axis} strokeDasharray="3 3" />
          ))}
          {placed.map((t) => (
            // a halo in the card colour keeps labels legible where a dashed line passes behind them
            <text key={t.label} x={t.cx} y={rowY(t.row)} textAnchor={t.anchor} fontSize={11.5} fill={C.ink2} stroke={C.card} strokeWidth={4} strokeLinejoin="round" paintOrder="stroke">
              {t.label}
            </text>
          ))}
          {before !== undefined && <circle cx={x(clampP(before))} cy={barY} r={6} fill={C.gray} stroke={C.card} strokeWidth={2} />}
          <circle cx={x(clampP(now))} cy={barY} r={8} fill={nowColor} stroke={C.card} strokeWidth={2} />
          {TICKS.map((t) => (
            <text key={t} x={x(t)} y={h - 4} textAnchor={t === 1 ? 'end' : t === 0.001 ? 'start' : 'middle'} fontSize={TICK_FONT} fill={C.ink2}>
              {t * 100}%
            </text>
          ))}
        </svg>
      </div>
      <p className="mt-1 text-sm text-ink-2">{note}</p>
    </div>
  );
}
