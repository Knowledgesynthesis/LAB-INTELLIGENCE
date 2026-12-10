import { useCallback, useState } from 'react';

/** Tracks an element's rendered width so charts are laid out in real pixels (text never scales). */
export function useWidth<T extends HTMLElement>(initial = 600): [(el: T | null) => (() => void) | undefined, number] {
  const [width, setWidth] = useState(initial);
  const ref = useCallback((el: T | null) => {
    if (!el) return undefined;
    setWidth(Math.round(el.getBoundingClientRect().width) || initial);
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [initial]);
  return [ref, width];
}

export interface Scale {
  (v: number): number;
  invert: (px: number) => number;
}

export function linearScale(d0: number, d1: number, r0: number, r1: number): Scale {
  const k = (r1 - r0) / (d1 - d0);
  const f = ((v: number) => r0 + (v - d0) * k) as Scale;
  f.invert = (px: number) => d0 + (px - r0) / k;
  return f;
}

export function logScale(d0: number, d1: number, r0: number, r1: number): Scale {
  const l = linearScale(Math.log10(d0), Math.log10(d1), r0, r1);
  const f = ((v: number) => l(Math.log10(v))) as Scale;
  f.invert = (px: number) => 10 ** l.invert(px);
  return f;
}

export const TICK_FONT = 12;

/** Round tick values covering [lo, hi] with roughly `count` intervals. */
export function niceTicks(lo: number, hi: number, count = 4): number[] {
  const span = hi - lo;
  if (!(span > 0)) return [lo];
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= raw) ?? 10 * mag;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

export const C = {
  pos: 'var(--pos)',
  neg: 'var(--neg)',
  aqua: 'var(--aqua)',
  gray: 'var(--gray-series)',
  accent: 'var(--accent)',
  ink: 'var(--ink)',
  ink2: 'var(--ink-2)',
  grid: 'var(--grid)',
  axis: 'var(--axis)',
  card: 'var(--card)',
  posSoft: 'var(--pos-soft)',
  negSoft: 'var(--neg-soft)',
};
