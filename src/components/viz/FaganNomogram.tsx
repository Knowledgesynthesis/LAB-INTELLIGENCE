import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { clamp, postTestProb } from '@/lib/math/probability';
import { nomo } from '@/lib/math/nomogram';
import { fmtLr, pct } from '@/lib/format';
import { C, linearScale, useWidth } from './scales';

const PROB_TICKS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.98, 0.99, 0.995, 0.999];
const LR_TICKS = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001];
const U_MAX = 6.91; // logit(0.999)

const fmtTick = (p: number) => {
  const v = p * 100;
  return v < 1 || v > 99 ? `${v.toFixed(1)}` : `${Math.round(v)}`;
};

interface FaganProps {
  pre: number;
  lrPos: number;
  lrNeg?: number;
  onPreChange?: (p: number) => void;
  onLrPosChange?: (lr: number) => void;
}

/**
 * Fagan nomogram drawn with true geometry: a straight line from the pre-test
 * probability through the likelihood ratio lands on the post-test probability.
 * Handles can be dragged (pointer) or nudged with arrow keys.
 */
export function FaganNomogram({ pre, lrPos, lrNeg, onPreChange, onLrPosChange }: FaganProps) {
  const [ref, width] = useWidth<HTMLDivElement>(420);
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<'pre' | 'lr' | null>(null);
  const w = Math.min(width, 520);
  const h = 460;
  const pad = { t: 34, b: 30 };
  const y = linearScale(U_MAX, -U_MAX, pad.t, h - pad.b);
  const xs = [w * 0.17, w * 0.5, w * 0.83];
  const post = postTestProb(pre, lrPos);
  const postNeg = lrNeg !== undefined ? postTestProb(pre, lrNeg) : undefined;
  const uPre = nomo.preToU(pre);

  const lineTo = (lr: number) => {
    const uMid = nomo.lrToU(lr);
    const uPost = 2 * uMid - uPre;
    return { x1: xs[0], y1: y(uPre), x2: xs[2], y2: y(uPost) };
  };

  const fromPointer = (e: PointerEvent<SVGSVGElement>) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box || !drag) return;
    const u = y.invert(e.clientY - box.top);
    if (drag === 'pre') onPreChange?.(clamp(Number(nomo.uToPre(clamp(u, -U_MAX, U_MAX)).toPrecision(3)), 0.001, 0.999));
    else onLrPosChange?.(clamp(Number(nomo.uToLr(clamp(u, -3.45, 3.45)).toPrecision(3)), 0.001, 1000));
  };

  const keyAdjust = (which: 'pre' | 'lr') => (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    if (which === 'pre') onPreChange?.(clamp(Number(nomo.uToPre(uPre + dir * 0.1).toPrecision(3)), 0.001, 0.999));
    else onLrPosChange?.(clamp(Number((lrPos * Math.exp(dir * 0.1)).toPrecision(3)), 0.001, 1000));
  };

  const axis = (x: number, ticks: number[], toU: (v: number) => number, fmt: (v: number) => string, title: string, side: 'left' | 'right') => (
    <g>
      <line x1={x} x2={x} y1={y(toU(ticks[0]))} y2={y(toU(ticks[ticks.length - 1]))} stroke={C.axis} strokeWidth={1.5} />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x - 4} x2={x + 4} y1={y(toU(t))} y2={y(toU(t))} stroke={C.axis} />
          <text x={side === 'left' ? x - 8 : x + 8} y={y(toU(t))} dominantBaseline="central" textAnchor={side === 'left' ? 'end' : 'start'} fontSize={11} fill={C.ink2} className="tnum">
            {fmt(t)}
          </text>
        </g>
      ))}
      <text x={x} y={14} textAnchor="middle" fontSize={12} fontWeight={600} fill={C.ink}>
        {title}
      </text>
    </g>
  );

  const pl = lineTo(lrPos);
  const nl = lrNeg !== undefined ? lineTo(lrNeg) : null;
  const handleProps = (which: 'pre' | 'lr') => ({
    tabIndex: 0,
    role: 'slider' as const,
    'aria-orientation': 'vertical' as const,
    onPointerDown: (e: PointerEvent) => {
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
      setDrag(which);
    },
    onKeyDown: keyAdjust(which),
    style: { cursor: 'ns-resize', touchAction: 'none' as const },
  });

  return (
    <div ref={ref} className="w-full">
      <svg
        ref={svgRef}
        width={w}
        height={h}
        className="viz-mark mx-auto block touch-none select-none"
        onPointerMove={fromPointer}
        onPointerUp={() => setDrag(null)}
        onPointerLeave={() => setDrag(null)}
        aria-label={`Fagan nomogram. Pre-test ${pct(pre)}, LR ${fmtLr(lrPos)} gives post-test ${pct(post)}${postNeg !== undefined ? `; LR ${fmtLr(lrNeg!)} gives ${pct(postNeg)}` : ''}.`}
      >
        {axis(xs[0], PROB_TICKS, nomo.preToU, fmtTick, 'Pre-test %', 'left')}
        {axis(xs[1], LR_TICKS, nomo.lrToU, (v) => (v >= 1 ? String(v) : String(v)), 'Likelihood ratio', 'right')}
        {axis(xs[2], PROB_TICKS, nomo.postToU, fmtTick, 'Post-test %', 'right')}
        {nl && <line {...nl} stroke={C.neg} strokeWidth={2.5} strokeLinecap="round" />}
        <line {...pl} stroke={C.pos} strokeWidth={2.5} strokeLinecap="round" />
        {nl && <circle cx={nl.x2} cy={nl.y2} r={6} fill={C.neg} stroke={C.card} strokeWidth={2} />}
        <circle cx={pl.x2} cy={pl.y2} r={6} fill={C.pos} stroke={C.card} strokeWidth={2} />
        <g {...handleProps('pre')} aria-label="Pre-test probability" aria-valuetext={pct(pre)} aria-valuenow={Math.round(pre * 1000) / 10} aria-valuemin={0.1} aria-valuemax={99.9}>
          <circle cx={xs[0]} cy={y(uPre)} r={16} fill="transparent" />
          <circle cx={xs[0]} cy={y(uPre)} r={8} fill={C.gray} stroke={C.card} strokeWidth={2.5} />
        </g>
        <g {...handleProps('lr')} aria-label="Likelihood ratio" aria-valuetext={fmtLr(lrPos)} aria-valuenow={lrPos} aria-valuemin={0.001} aria-valuemax={1000}>
          <circle cx={xs[1]} cy={y(nomo.lrToU(lrPos))} r={16} fill="transparent" />
          <circle cx={xs[1]} cy={y(nomo.lrToU(lrPos))} r={8} fill={C.pos} stroke={C.card} strokeWidth={2.5} />
        </g>
        {nl && <circle cx={xs[1]} cy={y(nomo.lrToU(lrNeg!))} r={6} fill={C.neg} stroke={C.card} strokeWidth={2} />}
      </svg>
    </div>
  );
}
