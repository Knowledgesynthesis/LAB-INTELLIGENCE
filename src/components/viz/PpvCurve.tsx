import { useMemo, useState, type PointerEvent } from 'react';
import { npv, ppv } from '@/lib/math/probability';
import { pct } from '@/lib/format';
import { ChartTooltip, Legend, TipRow } from './chart';
import { C, linearScale, logScale, TICK_FONT, useWidth } from './scales';

const TICKS = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 0.99];
const tickLabel = (t: number) => (t < 0.01 ? `${(t * 100).toFixed(1)}%` : `${Math.round(t * 100)}%`);

interface PpvCurveProps {
  sn: number;
  sp: number;
  prevalence: number;
  onPrevalence?: (p: number) => void;
}

/** PPV (orange) and NPV (blue) across prevalence on a log axis; click or drag to move the marker. */
export function PpvCurve({ sn, sp, prevalence, onPrevalence }: PpvCurveProps) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const h = 260;
  const m = { l: 42, r: 44, t: 14, b: 40 };
  const x = logScale(0.001, 0.99, m.l, width - m.r);
  const y = linearScale(0, 1, h - m.b, m.t);
  const [hover, setHover] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const grid = useMemo(() => Array.from({ length: 121 }, (_, i) => 10 ** (-3 + (i / 120) * Math.log10(990))), []);
  const line = (f: (p: number) => number) => grid.map((p, i) => `${i ? 'L' : 'M'}${x(p)} ${y(f(p))}`).join(' ');
  const fP = (p: number) => ppv(p, sn, sp);
  const fN = (p: number) => npv(p, sn, sp);
  const valueAt = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const v = x.invert(e.clientX - box.left);
    return Math.min(0.99, Math.max(0.001, v));
  };
  const hp = hover;
  const cur = prevalence;
  return (
    <figure className="m-0">
      <div ref={ref} className="relative w-full">
        <svg
          width={width}
          height={h}
          className="viz-mark block touch-none select-none"
          role="img"
          aria-label={`Predictive values across prevalence. At ${pct(cur)} prevalence: PPV ${pct(fP(cur))}, NPV ${pct(fN(cur))}.`}
          onPointerDown={(e) => {
            if (!onPrevalence) return;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            setDragging(true);
            onPrevalence(Number(valueAt(e).toPrecision(2)));
          }}
          onPointerMove={(e) => {
            const v = valueAt(e);
            setHover(v);
            if (dragging && onPrevalence) onPrevalence(Number(v.toPrecision(2)));
          }}
          onPointerUp={() => setDragging(false)}
          onPointerLeave={() => {
            setHover(null);
            setDragging(false);
          }}
          style={{ cursor: onPrevalence ? 'pointer' : undefined }}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line x1={m.l} x2={width - m.r} y1={y(t)} y2={y(t)} stroke={C.grid} />
              <text x={m.l - 6} y={y(t)} dominantBaseline="central" textAnchor="end" fontSize={TICK_FONT} fill={C.ink2}>
                {t * 100}%
              </text>
            </g>
          ))}
          {TICKS.map((t) => (
            <text key={t} x={x(t)} y={h - m.b + 16} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
              {tickLabel(t)}
            </text>
          ))}
          <text x={(m.l + width - m.r) / 2} y={h - 4} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
            Prevalence / pre-test probability (log scale)
          </text>
          <path d={line(fN)} fill="none" stroke={C.neg} strokeWidth={2} />
          <path d={line(fP)} fill="none" stroke={C.pos} strokeWidth={2} />
          <text x={width - m.r + 6} y={y(fP(0.99))} dominantBaseline="central" fontSize={12} fontWeight={600} fill={C.ink}>
            PPV
          </text>
          <text x={width - m.r + 6} y={y(fN(0.99))} dominantBaseline="central" fontSize={12} fontWeight={600} fill={C.ink}>
            NPV
          </text>
          {hp !== null && <line x1={x(hp)} x2={x(hp)} y1={m.t} y2={h - m.b} stroke={C.axis} />}
          <line x1={x(cur)} x2={x(cur)} y1={m.t} y2={h - m.b} stroke={C.ink} strokeWidth={1.5} strokeDasharray="3 3" />
          <circle cx={x(cur)} cy={y(fN(cur))} r={6} fill={C.neg} stroke={C.card} strokeWidth={2} />
          <circle cx={x(cur)} cy={y(fP(cur))} r={6} fill={C.pos} stroke={C.card} strokeWidth={2} />
        </svg>
        {hp !== null && (
          <ChartTooltip x={x(hp)} y={m.t} width={width}>
            <TipRow label="Prevalence" value={pct(hp)} />
            <TipRow label="PPV" value={pct(fP(hp))} swatch={C.pos} />
            <TipRow label="NPV" value={pct(fN(hp))} swatch={C.neg} />
          </ChartTooltip>
        )}
      </div>
      <figcaption className="mt-2">
        <Legend
          items={[
            { label: 'PPV — chance of disease after a positive result', color: C.pos, shape: 'line' },
            { label: 'NPV — chance of no disease after a negative result', color: C.neg, shape: 'line' },
          ]}
        />
      </figcaption>
    </figure>
  );
}
