import { useState } from 'react';
import { Segmented } from '@/components/ui/Segmented';
import { Legend } from './chart';
import { C, logScale, TICK_FONT, useWidth } from './scales';

type Stage = 'pre' | 'pos' | 'neg';

/** Morgan DJ et al. JAMA Intern Med 2021;181:747-55 — 553 practitioners; median estimates vs evidence ranges (%). */
const data: Array<{ scenario: string; test: string; est: Record<Stage, number>; ev: Record<Stage, [number, number]>; evText: Record<Stage, string> }> = [
  { scenario: 'Pneumonia', test: 'chest radiograph', est: { pre: 80, pos: 95, neg: 50 }, ev: { pre: [25, 42], pos: [46, 65], neg: [10, 19] }, evText: { pre: '25–42', pos: '46–65', neg: '10–19' } },
  { scenario: 'Breast cancer', test: 'screening mammogram', est: { pre: 5, pos: 50, neg: 5 }, ev: { pre: [0.2, 0.3], pos: [3, 9], neg: [0.01, 0.05] }, evText: { pre: '0.2–0.3', pos: '3–9', neg: '<0.05' } },
  { scenario: 'Cardiac ischemia', test: 'stress test', est: { pre: 10, pos: 70, neg: 5 }, ev: { pre: [1, 4.4], pos: [2, 11], neg: [0.43, 2.5] }, evText: { pre: '1–4.4', pos: '2–11', neg: '0.43–2.5' } },
  { scenario: 'Urinary tract infection', test: 'urine culture', est: { pre: 20, pos: 80, neg: 5 }, ev: { pre: [0.01, 1], pos: [0.01, 8.3], neg: [0.01, 0.11] }, evText: { pre: '0–1', pos: '0–8.3', neg: '0–0.11' } },
];

const stageLabel: Record<Stage, string> = { pre: 'Before testing', pos: 'After a positive result', neg: 'After a negative result' };
const ticks = [0.01, 0.1, 1, 10, 100];

export function MorganChart() {
  const [stage, setStage] = useState<Stage>('pos');
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const labelW = Math.min(150, width * 0.34);
  const m = { l: labelW, r: 18, t: 8, b: 34 };
  const rowH = 46;
  const h = m.t + data.length * rowH + m.b;
  const x = logScale(0.01, 100, m.l, width - m.r);
  return (
    <figure className="m-0">
      <Segmented
        label="Stage"
        hideLabel
        value={stage}
        onChange={setStage}
        options={[
          { value: 'pre', label: 'Before test' },
          { value: 'pos', label: 'After positive' },
          { value: 'neg', label: 'After negative' },
        ]}
      />
      <div ref={ref} className="mt-3 w-full">
        <svg width={width} height={h} role="img" aria-label={`${stageLabel[stage]}: ${data.map((d) => `${d.scenario}, clinicians estimated ${d.est[stage]}% versus evidence ${d.evText[stage]}%`).join('; ')}.`} className="viz-mark block">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={m.t} y2={h - m.b} stroke={C.grid} />
              <text x={x(t)} y={h - m.b + 16} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
                {t}%
              </text>
            </g>
          ))}
          <text x={(m.l + width - m.r) / 2} y={h - 3} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
            Probability of disease (log scale)
          </text>
          {data.map((d, i) => {
            const cy = m.t + i * rowH + rowH / 2;
            const [lo, hi] = d.ev[stage];
            const est = d.est[stage];
            return (
              <g key={d.scenario}>
                <text x={0} y={cy - 7} fontSize={12.5} fontWeight={600} fill={C.ink}>
                  {d.scenario}
                </text>
                <text x={0} y={cy + 9} fontSize={11.5} fill={C.ink2}>
                  {d.test}
                </text>
                <line x1={x(Math.min(lo, est))} x2={x(Math.max(hi, est))} y1={cy} y2={cy} stroke={C.axis} strokeWidth={1.5} strokeDasharray="2 3" />
                <rect x={x(lo)} y={cy - 7} width={Math.max(6, x(hi) - x(lo))} height={14} rx={4} fill={C.gray} />
                <circle cx={x(est)} cy={cy} r={7} fill={C.accent} stroke={C.card} strokeWidth={2} />
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="mt-2 space-y-2">
        <Legend
          items={[
            { label: 'Evidence-based range', color: C.gray, shape: 'band' },
            { label: 'Clinicians’ median estimate', color: C.accent },
          ]}
        />
        <details className="text-sm text-ink-2">
          <summary className="cursor-pointer select-none font-medium text-ink">Data table</summary>
          <table className="mt-2 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line">
                <th className="py-1 pr-2 font-semibold">Scenario</th>
                <th className="py-1 pr-2 font-semibold">Stage</th>
                <th className="py-1 pr-2 font-semibold">Median estimate</th>
                <th className="py-1 font-semibold">Evidence range</th>
              </tr>
            </thead>
            <tbody>
              {data.flatMap((d) =>
                (['pre', 'pos', 'neg'] as Stage[]).map((s) => (
                  <tr key={d.scenario + s} className="border-b border-line/60">
                    <td className="py-1 pr-2">{d.scenario}</td>
                    <td className="py-1 pr-2">{stageLabel[s]}</td>
                    <td className="tnum py-1 pr-2">{d.est[s]}%</td>
                    <td className="tnum py-1">{d.evText[s]}%</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </details>
      </figcaption>
    </figure>
  );
}
