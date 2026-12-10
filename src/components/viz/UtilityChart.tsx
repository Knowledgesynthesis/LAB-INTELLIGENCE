import { useState, type PointerEvent } from 'react';
import { expectedUtility, thresholds, type Strategy, type ThresholdInputs } from '@/lib/math/threshold';
import { fmtNum, pct } from '@/lib/format';
import { ChartTooltip, Legend, TipRow } from './chart';
import { C, linearScale, niceTicks, TICK_FONT, useWidth } from './scales';

const series: Array<{ key: Strategy; label: string; color: string }> = [
  { key: 'withhold', label: 'No test, no treatment', color: C.neg },
  { key: 'test', label: 'Test, treat if positive', color: C.aqua },
  { key: 'treat', label: 'Treat without testing', color: C.pos },
];

/**
 * Expected utility of each strategy across pre-test probability (Pauker & Kassirer 1980).
 * Where lines cross are the testing and treatment thresholds.
 */
export function UtilityChart({ inputs, pre }: { inputs: ThresholdInputs; pre: number }) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const h = 280;
  const m = { l: 44, r: 16, t: 26, b: 40 };
  const x = linearScale(0, 1, m.l, width - m.r);
  const lo = Math.min(-inputs.harm, -(1 - inputs.specificity) * inputs.harm - inputs.testRisk);
  const hi = Math.max(inputs.benefit, 0.1);
  const y = linearScale(lo, hi, h - m.b, m.t);
  const t = thresholds(inputs);
  const [hover, setHover] = useState<number | null>(null);
  const linePath = (k: Strategy) => `M${x(0)} ${y(expectedUtility(0, inputs)[k])} L${x(1)} ${y(expectedUtility(1, inputs)[k])}`;
  const yTicks = niceTicks(lo, hi, 4);
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const p = x.invert(e.clientX - box.left);
    setHover(p >= 0 && p <= 1 ? p : null);
  };
  const eu = hover !== null ? expectedUtility(hover, inputs) : null;
  const marks = t.testUseful
    ? [
        { p: t.testing, label: `testing threshold ${pct(t.testing)}` },
        { p: t.treatment, label: `treatment threshold ${pct(t.treatment)}` },
      ]
    : [{ p: t.noTest, label: `treatment threshold ${pct(t.noTest)}` }];
  return (
    <figure className="m-0">
      <div ref={ref} className="relative w-full">
        <svg width={width} height={h} className="viz-mark block" onPointerMove={onMove} onPointerLeave={() => setHover(null)} role="img" aria-label={`Expected utility of three strategies. ${marks.map((mk) => mk.label).join(', ')}. Pre-test probability ${pct(pre)}.`}>
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={m.l} x2={width - m.r} y1={y(v)} y2={y(v)} stroke={v === 0 ? C.axis : C.grid} />
              <text x={m.l - 6} y={y(v)} dominantBaseline="central" textAnchor="end" fontSize={TICK_FONT} fill={C.ink2}>
                {fmtNum(v, 1)}
              </text>
            </g>
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <text key={v} x={x(v)} y={h - m.b + 16} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
              {v * 100}%
            </text>
          ))}
          <text x={(m.l + width - m.r) / 2} y={h - 4} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
            Pre-test probability
          </text>
          <text transform={`translate(12 ${(m.t + h - m.b) / 2}) rotate(-90)`} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
            Expected utility
          </text>
          {marks.map((mk, i) => (
            <g key={mk.label}>
              <line x1={x(mk.p)} x2={x(mk.p)} y1={m.t} y2={h - m.b} stroke={C.ink2} strokeDasharray="4 3" />
              <text x={x(mk.p)} y={m.t - 8 - (i % 2) * 0} textAnchor={x(mk.p) > width * 0.6 ? 'end' : 'start'} dx={x(mk.p) > width * 0.6 ? -4 : 4} fontSize={11.5} fill={C.ink2}>
                {mk.label}
              </text>
            </g>
          ))}
          {series.map((s) => (
            <path key={s.key} d={linePath(s.key)} stroke={s.color} strokeWidth={2} fill="none" />
          ))}
          <line x1={x(pre)} x2={x(pre)} y1={m.t + 14} y2={h - m.b} stroke={C.ink} strokeWidth={2} />
          <text x={x(pre)} y={h - m.b - 6} textAnchor={x(pre) > width * 0.75 ? 'end' : 'start'} dx={x(pre) > width * 0.75 ? -5 : 5} fontSize={12} fontWeight={600} fill={C.ink}>
            this patient {pct(pre)}
          </text>
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={m.t} y2={h - m.b} stroke={C.axis} />}
        </svg>
        {eu && hover !== null && (
          <ChartTooltip x={x(hover)} y={m.t + 20} width={width}>
            <div className="mb-1 font-semibold">At {pct(hover)}</div>
            {series.map((s) => (
              <TipRow key={s.key} label={s.label.split(',')[0]} value={fmtNum(eu[s.key], 2)} swatch={s.color} />
            ))}
          </ChartTooltip>
        )}
      </div>
      <figcaption className="mt-2">
        <Legend items={series.map((s) => ({ label: s.label, color: s.color, shape: 'line' as const }))} />
      </figcaption>
    </figure>
  );
}
