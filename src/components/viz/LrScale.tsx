import { fmtLr } from '@/lib/format';
import { C, logScale, TICK_FONT, useWidth } from './scales';

const bands = [
  { from: 0.01, to: 0.1, label: 'Large', mix: 'var(--neg) 42%' },
  { from: 0.1, to: 0.2, label: 'Moderate', mix: 'var(--neg) 28%' },
  { from: 0.2, to: 0.5, label: 'Small', mix: 'var(--neg) 15%' },
  { from: 0.5, to: 2, label: 'Minimal', mix: 'var(--gray-series) 12%' },
  { from: 2, to: 5, label: 'Small', mix: 'var(--pos) 15%' },
  { from: 5, to: 10, label: 'Moderate', mix: 'var(--pos) 28%' },
  { from: 10, to: 100, label: 'Large', mix: 'var(--pos) 42%' },
];
const ticks = [0.01, 0.1, 0.2, 0.5, 1, 2, 5, 10, 100];

/**
 * Diverging likelihood-ratio scale with Jaeschke et al. (1994) categories:
 * blue = evidence against disease, orange = evidence for it, grey = little change.
 */
export function LrScale({ markers }: { markers: Array<{ lr: number; label: string }> }) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const m = { l: 16, r: 16 };
  const x = logScale(0.01, 100, m.l, width - m.r);
  const bandY = 44;
  const bandH = 26;
  const clampLr = (v: number) => Math.min(100, Math.max(0.01, v));
  return (
    <div ref={ref} className="w-full">
      <svg width={width} height={112} role="img" aria-label={`Likelihood ratio scale. ${markers.map((mk) => `${mk.label} ${fmtLr(mk.lr)}`).join('; ')}.`} className="viz-mark block overflow-visible">
        {bands.map((b) => {
          const w = x(b.to) - x(b.from);
          return (
            <g key={`${b.from}`}>
              <rect x={x(b.from) + 1} y={bandY} width={Math.max(0, w - 2)} height={bandH} rx={4} fill={`color-mix(in srgb, ${b.mix}, var(--card))`} />
              {w > b.label.length * 6.6 && (
                <text x={x(b.from) + w / 2} y={bandY + bandH / 2} dominantBaseline="central" textAnchor="middle" fontSize={11} fill={C.ink}>
                  {b.label}
                </text>
              )}
            </g>
          );
        })}
        {ticks.map((t) => (
          <text key={t} x={x(t)} y={bandY + bandH + 16} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
            {t}
          </text>
        ))}
        <text x={m.l} y={bandY + bandH + 34} fontSize={11.5} fill={C.ink2}>
          ← lowers probability
        </text>
        <text x={width - m.r} y={bandY + bandH + 34} textAnchor="end" fontSize={11.5} fill={C.ink2}>
          raises probability →
        </text>
        {markers.map((mk, i) => {
          const px = x(clampLr(mk.lr));
          const anchor = px < 70 ? 'start' : px > width - 70 ? 'end' : 'middle';
          return (
            <g key={mk.label}>
              <line x1={px} x2={px} y1={bandY - 6} y2={bandY + bandH} stroke={C.ink} strokeWidth={2} />
              <circle cx={px} cy={bandY - 8} r={5} fill={C.ink} stroke={C.card} strokeWidth={2} />
              <text x={px} y={bandY - 18 - (i % 2) * 14} textAnchor={anchor} fontSize={12} fontWeight={600} fill={C.ink}>
                {mk.label} {fmtLr(mk.lr)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
