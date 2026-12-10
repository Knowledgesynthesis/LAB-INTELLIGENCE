import { useMemo, useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { Stat } from '@/components/ui/Stat';
import { Legend } from '@/components/viz/chart';
import { C, linearScale, TICK_FONT, useWidth } from '@/components/viz/scales';
import { fmtNum } from '@/lib/format';
import { mulberry32 } from '@/lib/math/rng';

interface Person {
  first: number;
  second: number;
}

/** Simulated cohort: true level varies between people; each measurement adds within-person noise. */
function simulate(n: number, seed = 7): Person[] {
  const rand = mulberry32(seed);
  const gauss = () => {
    const u = Math.max(rand(), 1e-12);
    const v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  return Array.from({ length: n }, () => {
    const truth = 2.0 + 0.45 * gauss();
    return { first: Math.max(0.3, truth + 0.4 * gauss()), second: Math.max(0.3, truth + 0.4 * gauss()) };
  });
}

/** Scatter of first vs repeat measurement; people selected for a high first value "improve" with no treatment. */
export function RegressionToMean() {
  const people = useMemo(() => simulate(300), []);
  const [cut, setCut] = useState(2.8);
  const [ref, width] = useWidth<HTMLDivElement>(520);
  const size = Math.min(width, 440);
  const m = { l: 44, r: 10, t: 10, b: 40 };
  const lo = 0.5;
  const hi = 4;
  const x = linearScale(lo, hi, m.l, size - m.r);
  const y = linearScale(lo, hi, size - m.b, m.t);
  const selected = people.filter((p) => p.first >= cut);
  const mean = (xs: number[]) => xs.reduce((s, v) => s + v, 0) / (xs.length || 1);
  const m1 = mean(selected.map((p) => p.first));
  const m2 = mean(selected.map((p) => p.second));
  const ticks = [1, 2, 3, 4];
  return (
    <div className="space-y-4">
      <Slider label="Select people whose first triglyceride is at least" value={cut} onChange={setCut} min={1.5} max={3.4} step={0.05} format={(v) => `${v.toFixed(2)} mmol/L`} />
      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(0,1fr)_14rem]">
        <div ref={ref} className="min-w-0">
          <svg
            width={size}
            height={size}
            role="img"
            aria-label={`Simulated: ${selected.length} people selected for a first value of at least ${cut.toFixed(2)}. Their mean falls from ${fmtNum(m1, 2)} to ${fmtNum(m2, 2)} on repeat testing with no treatment.`}
            className="viz-mark block"
          >
            {ticks.map((t) => (
              <g key={t}>
                <line x1={x(t)} x2={x(t)} y1={m.t} y2={size - m.b} stroke={C.grid} />
                <line x1={m.l} x2={size - m.r} y1={y(t)} y2={y(t)} stroke={C.grid} />
                <text x={x(t)} y={size - m.b + 16} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
                  {t}
                </text>
                <text x={m.l - 6} y={y(t)} textAnchor="end" dominantBaseline="central" fontSize={TICK_FONT} fill={C.ink2}>
                  {t}
                </text>
              </g>
            ))}
            <rect x={x(cut)} y={m.t} width={size - m.r - x(cut)} height={size - m.b - m.t} fill="var(--accent-soft)" opacity={0.6} />
            <line x1={x(lo)} y1={y(lo)} x2={x(hi)} y2={y(hi)} stroke={C.axis} strokeDasharray="4 4" />
            <text x={x(3.55)} y={y(3.75)} fontSize={11.5} fill={C.ink2} textAnchor="end">
              no change
            </text>
            {people.map((p, i) => {
              const sel = p.first >= cut;
              return (
                <circle
                  key={i}
                  cx={x(Math.min(hi, Math.max(lo, p.first)))}
                  cy={y(Math.min(hi, Math.max(lo, p.second)))}
                  r={sel ? 3.6 : 2.8}
                  fill={sel ? C.accent : C.gray}
                  opacity={sel ? 0.95 : 0.45}
                  stroke={C.card}
                  strokeWidth={sel ? 1 : 0}
                />
              );
            })}
            <text x={(m.l + size - m.r) / 2} y={size - 6} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
              First result (mmol/L)
            </text>
            <text transform={`translate(12 ${(m.t + size - m.b) / 2}) rotate(-90)`} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
              Repeat, no treatment (mmol/L)
            </text>
          </svg>
          <div className="mt-2">
            <Legend
              items={[
                { label: 'Selected for a high first result', color: C.accent },
                { label: 'Everyone else', color: C.gray },
              ]}
            />
          </div>
        </div>
        <div className="grid gap-3">
          <Stat label="Selected" value={selected.length} sub="of 300 simulated people" />
          <Stat label="Mean, first test" value={fmtNum(m1, 2)} />
          <Stat label="Mean, repeat" value={fmtNum(m2, 2)} sub={selected.length ? `${fmtNum(((m2 - m1) / m1) * 100)}% with no intervention` : undefined} />
        </div>
      </div>
      <p className="text-xs text-ink-2">
        Simulated data: true levels vary between people (SD 0.45 mmol/L) and each measurement adds independent within-person variation (SD 0.40 mmol/L,
        about the 20% CVI of triglycerides).
      </p>
    </div>
  );
}
