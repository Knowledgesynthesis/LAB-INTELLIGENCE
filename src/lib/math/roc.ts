import { normCdf, normPdf } from './normal';

/**
 * Binormal model of a continuous test: results in people without the disease follow
 * N(0, 1); results in people with the disease follow N(mu, sd). A result above the
 * cut-off t is "positive".
 */
export interface Binormal {
  mu: number;
  sd: number;
}

export interface OperatingPoint {
  threshold: number;
  sensitivity: number;
  specificity: number;
}

export function operatingPoint(t: number, m: Binormal): OperatingPoint {
  return {
    threshold: t,
    sensitivity: 1 - normCdf((t - m.mu) / m.sd),
    specificity: normCdf(t),
  };
}

/** Closed-form area under the binormal ROC curve: Φ(mu / √(1 + sd²)). */
export function aucBinormal(m: Binormal): number {
  return normCdf(m.mu / Math.sqrt(1 + m.sd * m.sd));
}

/** Separation (mu) that gives a target AUC for a given sd. */
export function muForAuc(auc: number, sd: number, inv: (p: number) => number): number {
  return inv(auc) * Math.sqrt(1 + sd * sd);
}

export function thresholdRange(m: Binormal): [number, number] {
  return [Math.min(-4, m.mu - 4 * m.sd), Math.max(4, m.mu + 4 * m.sd)];
}

/** ROC points ordered by increasing false-positive rate, from (0,0) to (1,1). */
export function rocCurve(m: Binormal, steps = 240): Array<{ fpr: number; tpr: number; threshold: number }> {
  const [lo, hi] = thresholdRange(m);
  const pts: Array<{ fpr: number; tpr: number; threshold: number }> = [{ fpr: 0, tpr: 0, threshold: Infinity }];
  for (let i = 0; i <= steps; i++) {
    const t = hi - ((hi - lo) * i) / steps;
    const op = operatingPoint(t, m);
    pts.push({ fpr: 1 - op.specificity, tpr: op.sensitivity, threshold: t });
  }
  pts.push({ fpr: 1, tpr: 1, threshold: -Infinity });
  return pts;
}

/** Trapezoidal area under a sequence of (fpr, tpr) points. */
export function trapezoidAuc(points: Array<{ fpr: number; tpr: number }>): number {
  let area = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    area += ((b.fpr - a.fpr) * (a.tpr + b.tpr)) / 2;
  }
  return area;
}

/**
 * Likelihood ratio of a result exactly at value x = density ratio f_D(x) / f_ND(x),
 * which equals the slope of the ROC curve at that cut-off.
 */
export function pointLr(x: number, m: Binormal): number {
  return normPdf((x - m.mu) / m.sd) / m.sd / normPdf(x);
}

/** Interval likelihood ratio for results falling in [a, b). */
export function intervalLr(a: number, b: number, m: Binormal): number {
  const pD = normCdf((b - m.mu) / m.sd) - normCdf((a - m.mu) / m.sd);
  const pN = normCdf(b) - normCdf(a);
  return pN === 0 ? NaN : pD / pN;
}

/** Cut-off that maximises Youden's J (sensitivity + specificity − 1), found by scanning. */
export function youdenThreshold(m: Binormal, steps = 2000): OperatingPoint {
  const [lo, hi] = thresholdRange(m);
  let best = operatingPoint(lo, m);
  for (let i = 1; i <= steps; i++) {
    const op = operatingPoint(lo + ((hi - lo) * i) / steps, m);
    if (op.sensitivity + op.specificity > best.sensitivity + best.specificity) best = op;
  }
  return best;
}
