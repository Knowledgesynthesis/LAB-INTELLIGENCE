import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { Legend } from '@/components/viz/chart';
import { C, linearScale, TICK_FONT, useWidth } from '@/components/viz/scales';
import { expit, logit } from '@/lib/math/nomogram';
import { pct } from '@/lib/format';

/**
 * A model whose predicted odds are k × the true odds ranks patients exactly as well as a perfect
 * model (identical AUC) but every predicted risk is wrong.
 */
export function CalibrationDemo() {
  const [k, setK] = useState(3);
  const [ref, width] = useWidth<HTMLDivElement>(420);
  const size = Math.min(width, 380);
  const m = { l: 54, r: 22, t: 12, b: 40 };
  const x = linearScale(0, 1, m.l, size - m.r);
  const y = linearScale(0, 1, size - m.b, m.t);
  const observed = (pred: number) => expit(logit(pred) - Math.log(k));
  const pts = Array.from({ length: 99 }, (_, i) => (i + 1) / 100);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${y(observed(p)).toFixed(1)}`).join(' ');
  const decision = 0.2;
  const obsAtDecision = observed(decision);
  return (
    <div className="space-y-4">
      <Slider
        label="Model’s predicted odds ÷ true odds"
        value={k}
        onChange={setK}
        min={0.25}
        max={4}
        log
        format={(v) => (v >= 1 ? `${v.toFixed(2)}× (overestimates)` : `${v.toFixed(2)}× (underestimates)`)}
      />
      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(0,1fr)_15rem]">
        <div ref={ref} className="min-w-0">
          <svg width={size} height={size} role="img" aria-label={`Calibration plot: a model that predicts 20% risk corresponds to a true risk of ${pct(obsAtDecision)}.`} className="viz-mark block">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <g key={t}>
                <line x1={x(t)} x2={x(t)} y1={m.t} y2={size - m.b} stroke={C.grid} />
                <line x1={m.l} x2={size - m.r} y1={y(t)} y2={y(t)} stroke={C.grid} />
                <text x={x(t)} y={size - m.b + 16} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
                  {t * 100}%
                </text>
                <text x={m.l - 6} y={y(t)} textAnchor="end" dominantBaseline="central" fontSize={TICK_FONT} fill={C.ink2}>
                  {t * 100}%
                </text>
              </g>
            ))}
            <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke={C.gray} strokeWidth={2} strokeDasharray="5 4" />
            <path d={path} fill="none" stroke={C.accent} strokeWidth={2.5} />
            <line x1={x(decision)} x2={x(decision)} y1={y(0)} y2={y(obsAtDecision)} stroke={C.axis} strokeDasharray="3 3" />
            <circle cx={x(decision)} cy={y(obsAtDecision)} r={5} fill={C.accent} stroke={C.card} strokeWidth={2} />
            <text x={(m.l + size - m.r) / 2} y={size - 6} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
              Predicted risk
            </text>
            <text transform={`translate(12 ${(m.t + size - m.b) / 2}) rotate(-90)`} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
              Observed risk
            </text>
          </svg>
          <div className="mt-2">
            <Legend
              items={[
                { label: 'This model', color: C.accent, shape: 'line' },
                { label: 'Perfect calibration', color: C.gray, shape: 'line' },
              ]}
            />
          </div>
        </div>
        <div className="space-y-3 text-[0.95rem] text-ink">
          <p>
            Patients flagged at a predicted risk of <strong>20%</strong> actually have a <strong className="tnum">{pct(obsAtDecision)}</strong> risk.
          </p>
          <p className="text-ink-2">
            The ranking of patients — and therefore the AUC — is identical at every setting of the slider. Only calibration changes.
          </p>
        </div>
      </div>
    </div>
  );
}
