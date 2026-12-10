import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { normPdf } from '@/lib/math/normal';
import { clamp } from '@/lib/math/probability';
import { operatingPoint, pointLr, rocCurve, thresholdRange, type Binormal } from '@/lib/math/roc';
import { fmtLr, pct } from '@/lib/format';
import { ChartTooltip, Legend, TipRow } from './chart';
import { C, linearScale, TICK_FONT, useWidth } from './scales';

interface DistributionProps {
  model: Binormal;
  threshold: number;
  onThreshold: (t: number) => void;
  /** optional second cut-off for a rule-out / rule-in "grey zone" */
  lowThreshold?: number;
}

/**
 * Overlapping result distributions in people without (blue) and with (orange) the
 * disease. Shaded tails are the errors at the current cut-off: blue right of the
 * line = false positives; orange left of the line = false negatives.
 */
export function DistributionChart({ model, threshold, onThreshold, lowThreshold }: DistributionProps) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState(false);
  const h = 230;
  const m = { l: 12, r: 12, t: 16, b: 34 };
  const [lo, hi] = thresholdRange(model);
  const x = linearScale(lo, hi, m.l, width - m.r);
  const peak = Math.max(normPdf(0), normPdf(0) / model.sd);
  const y = linearScale(0, peak * 1.12, h - m.b, m.t);
  const steps = 160;
  const xsArr = Array.from({ length: steps + 1 }, (_, i) => lo + ((hi - lo) * i) / steps);
  const fN = (v: number) => normPdf(v);
  const fD = (v: number) => normPdf((v - model.mu) / model.sd) / model.sd;
  const path = (f: (v: number) => number, a = lo, b = hi) => {
    const pts = xsArr.filter((v) => v >= a && v <= b);
    if (pts.length === 0) return '';
    const all = [a, ...pts, b];
    return `M${x(a)} ${y(0)} ` + all.map((v) => `L${x(v)} ${y(f(v))}`).join(' ') + ` L${x(b)} ${y(0)} Z`;
  };
  const curve = (f: (v: number) => number) => xsArr.map((v, i) => `${i ? 'L' : 'M'}${x(v)} ${y(f(v))}`).join(' ');
  const t = threshold;
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    const box = svgRef.current?.getBoundingClientRect();
    if (box) onThreshold(Number(clamp(x.invert(e.clientX - box.left), lo, hi).toFixed(2)));
  };
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.05 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.05 : 0;
    if (d) {
      e.preventDefault();
      onThreshold(Number(clamp(t + d, lo, hi).toFixed(2)));
    }
  };
  const op = operatingPoint(t, model);
  return (
    <figure className="m-0">
      <div ref={ref} className="w-full">
        <svg
          ref={svgRef}
          width={width}
          height={h}
          className="viz-mark block touch-none select-none"
          onPointerMove={onMove}
          onPointerUp={() => setDrag(false)}
          onPointerLeave={() => setDrag(false)}
          aria-label={`Result distributions. Cut-off at ${t.toFixed(2)}: sensitivity ${pct(op.sensitivity)}, specificity ${pct(op.specificity)}.`}
        >
          <line x1={m.l} x2={width - m.r} y1={y(0)} y2={y(0)} stroke={C.axis} />
          {lowThreshold !== undefined && (
            <rect x={x(lowThreshold)} y={m.t} width={Math.max(0, x(t) - x(lowThreshold))} height={y(0) - m.t} fill="var(--sunken)" />
          )}
          <path d={path(fN, t, hi)} fill={C.neg} opacity={0.35} />
          <path d={path(fD, lo, lowThreshold ?? t)} fill={C.pos} opacity={0.35} />
          <path d={curve(fN)} fill="none" stroke={C.neg} strokeWidth={2} />
          <path d={curve(fD)} fill="none" stroke={C.pos} strokeWidth={2} />
          <text x={Math.max(m.l + 70, x(-1.1)) - 4} y={y(fN(-1.1)) - 6} textAnchor="end" fontSize={12} fontWeight={600} fill={C.ink}>
            No disease
          </text>
          <text
            x={Math.min(width - m.r - 52, x(model.mu + 1.1 * model.sd)) + 4}
            y={y(fD(model.mu + 1.1 * model.sd)) - 6}
            textAnchor="start"
            fontSize={12}
            fontWeight={600}
            fill={C.ink}
          >
            Disease
          </text>
          {lowThreshold !== undefined && <line x1={x(lowThreshold)} x2={x(lowThreshold)} y1={m.t} y2={y(0)} stroke={C.ink2} strokeWidth={2} strokeDasharray="4 3" />}
          <g
            tabIndex={0}
            role="slider"
            aria-label="Cut-off"
            aria-valuenow={t}
            aria-valuemin={lo}
            aria-valuemax={hi}
            aria-valuetext={`${t.toFixed(2)}; sensitivity ${pct(op.sensitivity)}, specificity ${pct(op.specificity)}`}
            onKeyDown={onKey}
            onPointerDown={(e) => {
              (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
              setDrag(true);
            }}
            style={{ cursor: 'ew-resize' }}
          >
            <rect x={x(t) - 14} y={m.t} width={28} height={y(0) - m.t} fill="transparent" />
            <line x1={x(t)} x2={x(t)} y1={m.t} y2={y(0)} stroke={C.ink} strokeWidth={2} />
            <circle cx={x(t)} cy={m.t + 6} r={7} fill={C.ink} stroke={C.card} strokeWidth={2} />
          </g>
          <text x={x(t)} y={h - 12} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
            cut-off
          </text>
          {x(t) - m.l > 120 && (
            <text x={m.l} y={h - 12} fontSize={TICK_FONT} fill={C.ink2}>
              lower results
            </text>
          )}
          {width - m.r - x(t) > 120 && (
            <text x={width - m.r} y={h - 12} textAnchor="end" fontSize={TICK_FONT} fill={C.ink2}>
              higher results
            </text>
          )}
        </svg>
      </div>
      <figcaption className="mt-2">
        <Legend
          items={[
            { label: 'No disease', color: C.neg, shape: 'line' },
            { label: 'Disease', color: C.pos, shape: 'line' },
            { label: 'False positives (blue tail)', color: 'color-mix(in srgb, var(--neg) 35%, transparent)', shape: 'band' },
            { label: 'False negatives (orange tail)', color: 'color-mix(in srgb, var(--pos) 35%, transparent)', shape: 'band' },
          ]}
        />
      </figcaption>
    </figure>
  );
}

/** ROC curve with the current operating point, chance diagonal and hover read-out. */
export function RocChart({ model, threshold, lowThreshold }: { model: Binormal; threshold: number; lowThreshold?: number }) {
  const [ref, width] = useWidth<HTMLDivElement>(360);
  const size = Math.min(width, 380);
  const m = { l: 44, r: 12, t: 12, b: 40 };
  const inner = size - m.l - m.r;
  const x = linearScale(0, 1, m.l, m.l + inner);
  const y = linearScale(0, 1, m.t + inner, m.t);
  const pts = useMemo(() => rocCurve(model, 200), [model]);
  const [hover, setHover] = useState<number | null>(null);
  const op = operatingPoint(threshold, model);
  const opLow = lowThreshold !== undefined ? operatingPoint(lowThreshold, model) : null;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.fpr)} ${y(p.tpr)}`).join(' ');
  const area = `${d} L${x(1)} ${y(0)} L${x(0)} ${y(0)} Z`;
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const fpr = x.invert(e.clientX - box.left);
    if (fpr < 0 || fpr > 1) return setHover(null);
    let best = 0;
    for (let i = 1; i < pts.length; i++) if (Math.abs(pts[i].fpr - fpr) < Math.abs(pts[best].fpr - fpr)) best = i;
    setHover(best);
  };
  const hp = hover !== null ? pts[hover] : null;
  return (
    <div ref={ref} className="relative w-full">
      <svg
        width={size}
        height={size}
        className="viz-mark block"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        aria-label={`ROC curve. Current cut-off: sensitivity ${pct(op.sensitivity)}, false-positive rate ${pct(1 - op.specificity)}.`}
        role="img"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={y(0)} y2={y(1)} stroke={C.grid} />
            <line x1={x(0)} x2={x(1)} y1={y(t)} y2={y(t)} stroke={C.grid} />
            <text x={x(t)} y={y(0) + 16} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
              {t * 100}
            </text>
            <text x={x(0) - 6} y={y(t)} dominantBaseline="central" textAnchor="end" fontSize={TICK_FONT} fill={C.ink2}>
              {t * 100}
            </text>
          </g>
        ))}
        <text x={x(0.5)} y={size - 6} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
          False-positive rate (1 − specificity), %
        </text>
        <text transform={`translate(12 ${y(0.5)}) rotate(-90)`} textAnchor="middle" fontSize={TICK_FONT} fill={C.ink2}>
          Sensitivity, %
        </text>
        <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke={C.axis} strokeDasharray="4 4" />
        <path d={area} fill="var(--accent)" opacity={0.08} />
        <path d={d} fill="none" stroke={C.accent} strokeWidth={2.5} />
        {hp && <line x1={x(hp.fpr)} x2={x(hp.fpr)} y1={y(0)} y2={y(1)} stroke={C.axis} />}
        {hp && <circle cx={x(hp.fpr)} cy={y(hp.tpr)} r={5} fill={C.accent} stroke={C.card} strokeWidth={2} />}
        {opLow && <circle cx={x(1 - opLow.specificity)} cy={y(opLow.sensitivity)} r={7} fill={C.card} stroke={C.ink} strokeWidth={2} />}
        <circle cx={x(1 - op.specificity)} cy={y(op.sensitivity)} r={8} fill={C.ink} stroke={C.card} strokeWidth={2.5} />
      </svg>
      {hp && Number.isFinite(hp.threshold) && (
        <ChartTooltip x={x(hp.fpr)} y={y(hp.tpr) - 70} width={size}>
          <TipRow label="Sensitivity" value={pct(hp.tpr)} />
          <TipRow label="Specificity" value={pct(1 - hp.fpr)} />
          <TipRow label="LR at this cut-off" value={fmtLr(pointLr(hp.threshold, model))} />
        </ChartTooltip>
      )}
    </div>
  );
}
