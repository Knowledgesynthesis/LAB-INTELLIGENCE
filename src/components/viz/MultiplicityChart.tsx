import { pAnyAbnormal } from '@/lib/math/variation';
import { pct } from '@/lib/format';
import { C, linearScale, TICK_FONT, useWidth } from './scales';

/** Chance that ≥1 of n independent results is "abnormal" in a healthy person. */
export function MultiplicityChart({ n, max = 30 }: { n: number; max?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const h = 220;
  const m = { l: 40, r: 8, t: 26, b: 36 };
  const band = (width - m.l - m.r) / max;
  const barW = Math.min(18, band * 0.7);
  const y = linearScale(0, 1, h - m.b, m.t);
  const bar = (k: number) => {
    const x0 = m.l + (k - 1) * band + (band - barW) / 2;
    const top = y(pAnyAbnormal(k));
    const r = Math.min(4, barW / 2, (h - m.b - top) / 2);
    const base = h - m.b;
    return `M${x0} ${base} V${top + r} Q${x0} ${top} ${x0 + r} ${top} H${x0 + barW - r} Q${x0 + barW} ${top} ${x0 + barW} ${top + r} V${base} Z`;
  };
  return (
    <div ref={ref} className="w-full">
      <svg width={width} height={h} role="img" aria-label={`With ${n} tests, a healthy person has a ${pct(pAnyAbnormal(n))} chance of at least one result outside the reference interval.`} className="viz-mark block">
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={m.l} x2={width - m.r} y1={y(t)} y2={y(t)} stroke={C.grid} />
            <text x={m.l - 6} y={y(t)} dominantBaseline="central" textAnchor="end" fontSize={TICK_FONT} fill={C.ink2}>
              {t * 100}%
            </text>
          </g>
        ))}
        {Array.from({ length: max }, (_, i) => i + 1).map((k) => (
          <path key={k} d={bar(k)} fill={k === n ? C.accent : 'color-mix(in srgb, var(--accent) 30%, var(--card))'} />
        ))}
        {[1, 5, 10, 15, 20, 25, 30].filter((k) => k <= max).map((k) => (
          <text key={k} x={m.l + (k - 0.5) * band} y={h - m.b + 16} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
            {k}
          </text>
        ))}
        <text x={(m.l + width - m.r) / 2} y={h - 4} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
          Number of independent tests
        </text>
        <text
          x={Math.min(width - m.r - 4, Math.max(m.l + 4, m.l + (n - 0.5) * band))}
          y={y(pAnyAbnormal(n)) - 8}
          textAnchor={n > max * 0.8 ? 'end' : n < max * 0.2 ? 'start' : 'middle'}
          fontSize={12.5}
          fontWeight={600}
          fill={C.ink}
        >
          {n} tests → {pct(pAnyAbnormal(n))}
        </text>
      </svg>
    </div>
  );
}
