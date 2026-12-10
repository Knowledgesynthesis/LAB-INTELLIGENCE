/**
 * Core diagnostic-probability arithmetic. Probabilities are proportions in [0, 1].
 * Functions return NaN for undefined or contradictory input instead of throwing,
 * so the UI can render "—" rather than crash.
 */

export const isProb = (p: number): boolean => Number.isFinite(p) && p >= 0 && p <= 1;

export function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}

/** Probability → odds (p = 1 gives Infinity). */
export function toOdds(p: number): number {
  if (!isProb(p)) return NaN;
  return p === 1 ? Infinity : p / (1 - p);
}

/** Odds → probability. */
export function toProb(odds: number): number {
  if (Number.isNaN(odds) || odds < 0) return NaN;
  return odds === Infinity ? 1 : odds / (1 + odds);
}

/** LR+ = sensitivity / (1 − specificity). */
export function lrPositive(sn: number, sp: number): number {
  if (!isProb(sn) || !isProb(sp)) return NaN;
  if (sp === 1) return sn === 0 ? NaN : Infinity;
  return sn / (1 - sp);
}

/** LR− = (1 − sensitivity) / specificity. */
export function lrNegative(sn: number, sp: number): number {
  if (!isProb(sn) || !isProb(sp)) return NaN;
  if (sp === 0) return sn === 1 ? NaN : Infinity;
  return (1 - sn) / sp;
}

/**
 * Bayes' theorem in odds form: post-test odds = pre-test odds × LR.
 * Certainty (0 or 1) is not moved by any finite, non-zero LR; contradictory
 * combinations (certain disease with LR 0, no disease with LR ∞) return NaN.
 */
export function postTestProb(pre: number, lr: number): number {
  if (!isProb(pre) || Number.isNaN(lr) || lr < 0) return NaN;
  if (pre === 0) return lr === Infinity ? NaN : 0;
  if (pre === 1) return lr === 0 ? NaN : 1;
  if (lr === Infinity) return 1;
  const odds = (pre / (1 - pre)) * lr;
  return odds / (1 + odds);
}

/** Applies several likelihood ratios in sequence (assumes conditional independence). */
export function chainPostTest(pre: number, lrs: number[]): number {
  return lrs.reduce((p, lr) => postTestProb(p, lr), pre);
}

/** Likelihood ratio required to move from `pre` to `target`. */
export function lrNeeded(pre: number, target: number): number {
  const a = toOdds(pre);
  const b = toOdds(target);
  if (!Number.isFinite(a) || !Number.isFinite(b) || a === 0) return NaN;
  return b / a;
}

export function ppv(prev: number, sn: number, sp: number): number {
  if (!isProb(prev) || !isProb(sn) || !isProb(sp)) return NaN;
  const tp = sn * prev;
  const fp = (1 - sp) * (1 - prev);
  return tp + fp === 0 ? NaN : tp / (tp + fp);
}

export function npv(prev: number, sn: number, sp: number): number {
  if (!isProb(prev) || !isProb(sn) || !isProb(sp)) return NaN;
  const tn = sp * (1 - prev);
  const fn = (1 - sn) * prev;
  return tn + fn === 0 ? NaN : tn / (tn + fn);
}

/** Probability that the test is positive at a given prevalence. */
export function positiveRate(prev: number, sn: number, sp: number): number {
  return sn * prev + (1 - sp) * (1 - prev);
}

export interface Counts {
  tp: number;
  fp: number;
  fn: number;
  tn: number;
}

export interface Metrics {
  n: number;
  prevalence: number;
  sensitivity: number;
  specificity: number;
  ppv: number;
  npv: number;
  lrPos: number;
  lrNeg: number;
  accuracy: number;
}

const ratio = (a: number, b: number) => (b === 0 ? NaN : a / b);

/** All standard accuracy measures from a 2×2 table of counts. */
export function metricsFromCounts({ tp, fp, fn, tn }: Counts): Metrics {
  const n = tp + fp + fn + tn;
  const sensitivity = ratio(tp, tp + fn);
  const specificity = ratio(tn, tn + fp);
  return {
    n,
    prevalence: ratio(tp + fn, n),
    sensitivity,
    specificity,
    ppv: ratio(tp, tp + fp),
    npv: ratio(tn, tn + fn),
    lrPos: lrPositive(sensitivity, specificity),
    lrNeg: lrNegative(sensitivity, specificity),
    accuracy: ratio(tp + tn, n),
  };
}

/**
 * Natural frequencies for a cohort of `n` people, rounded hierarchically the way a
 * frequency tree is drawn: first who has the disease, then who tests positive within
 * each branch. Cells always sum to `n`.
 */
export function naturalFrequencies(n: number, prev: number, sn: number, sp: number): Counts {
  const diseased = Math.round(n * prev);
  const healthy = n - diseased;
  const tp = Math.round(diseased * sn);
  const fp = Math.round(healthy * (1 - sp));
  return { tp, fn: diseased - tp, fp, tn: healthy - fp };
}

/**
 * McGee's bedside shortcut (J Gen Intern Med 2002): for pre-test probabilities of
 * 10–90%, LR 2, 5 and 10 add ≈15, 30 and 45 percentage points; 0.5, 0.2 and 0.1
 * subtract the same. Generalised here as 19.5 × ln(LR) points.
 */
export function mcgeeEstimate(pre: number, lr: number): number {
  return clamp(pre + (19.5 * Math.log(lr)) / 100, 0, 1);
}

export type LrStrength = 'large' | 'moderate' | 'small' | 'minimal';

/** Jaeschke, Guyatt & Sackett (JAMA 1994) rule-of-thumb categories. */
export function lrStrength(lr: number): LrStrength {
  const s = lr >= 1 ? lr : 1 / lr;
  if (s > 10) return 'large';
  if (s >= 5) return 'moderate';
  if (s >= 2) return 'small';
  return 'minimal';
}
