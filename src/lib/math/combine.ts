import { clamp } from './probability';

/**
 * Combining two binary tests. Conditional dependence is modelled with a correlation
 * coefficient between the two results within each disease group (0 = conditionally
 * independent). Joint probabilities are clamped to the Fréchet bounds.
 */
export interface TestPair {
  sn1: number;
  sp1: number;
  sn2: number;
  sp2: number;
  /** correlation of results among people with the disease */
  rhoD?: number;
  /** correlation of results among people without the disease */
  rhoN?: number;
}

/** P(X = 1 and Y = 1) for Bernoulli(a), Bernoulli(b) with correlation rho. */
export function jointBoth(a: number, b: number, rho: number): number {
  const p = a * b + rho * Math.sqrt(a * (1 - a) * b * (1 - b));
  return clamp(p, Math.max(0, a + b - 1), Math.min(a, b));
}

export interface Combined {
  series: { sensitivity: number; specificity: number };
  parallel: { sensitivity: number; specificity: number };
  /** exact LR for "both positive" given the dependence */
  lrBothPositive: number;
  /** naive product LR1+ × LR2+ (what you get if you wrongly assume independence) */
  lrBothPositiveNaive: number;
  lrBothNegative: number;
  lrBothNegativeNaive: number;
}

export function combineTests({ sn1, sp1, sn2, sp2, rhoD = 0, rhoN = 0 }: TestPair): Combined {
  const posPosD = jointBoth(sn1, sn2, rhoD); // both positive | disease
  const negNegN = jointBoth(sp1, sp2, rhoN); // both negative | no disease
  const posPosN = 1 - sp1 - sp2 + negNegN; // both positive | no disease
  const negNegD = 1 - sn1 - sn2 + posPosD; // both negative | disease
  return {
    series: { sensitivity: posPosD, specificity: 1 - posPosN },
    parallel: { sensitivity: 1 - negNegD, specificity: negNegN },
    lrBothPositive: posPosN === 0 ? Infinity : posPosD / posPosN,
    lrBothPositiveNaive: (sn1 / (1 - sp1)) * (sn2 / (1 - sp2)),
    lrBothNegative: negNegN === 0 ? Infinity : negNegD / negNegN,
    lrBothNegativeNaive: ((1 - sn1) / sp1) * ((1 - sn2) / sp2),
  };
}
