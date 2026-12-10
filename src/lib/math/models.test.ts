import { describe, expect, it } from 'vitest';
import { combineTests, jointBoth } from './combine';
import { nomo, nomogramPost } from './nomogram';
import { normCdf, normInv, normPdf } from './normal';
import { lrPositive, postTestProb } from './probability';
import { aucBinormal, intervalLr, operatingPoint, pointLr, rocCurve, trapezoidAuc, youdenThreshold } from './roc';
import { mulberry32 } from './rng';
import { bestStrategy, expectedUtility, thresholds, treatmentThreshold } from './threshold';
import { indexOfIndividuality, pAnyAbnormal, percentChange, rcv, rcvLogNormal } from './variation';

describe('normal distribution', () => {
  it('matches reference values', () => {
    expect(normCdf(0)).toBeCloseTo(0.5, 7);
    expect(normCdf(1.959964)).toBeCloseTo(0.975, 6);
    expect(normCdf(-1)).toBeCloseTo(0.158655, 6);
    expect(normPdf(0)).toBeCloseTo(0.398942, 6);
    expect(normInv(0.975)).toBeCloseTo(1.959964, 5);
    expect(normInv(0.001)).toBeCloseTo(-3.090232, 5);
  });

  it('inverts the CDF (property)', () => {
    const r = mulberry32(3);
    for (let i = 0; i < 1000; i++) {
      const p = r() * 0.9998 + 0.0001;
      expect(normCdf(normInv(p))).toBeCloseTo(p, 6);
    }
  });
});

describe('binormal ROC', () => {
  it('gives AUC 0.5 with no separation and Φ(d′/√2) with equal variances', () => {
    expect(aucBinormal({ mu: 0, sd: 1 })).toBeCloseTo(0.5, 7);
    expect(aucBinormal({ mu: 1.5, sd: 1 })).toBeCloseTo(normCdf(1.5 / Math.SQRT2), 7);
  });

  it('closed-form AUC equals the area under the plotted curve (property)', () => {
    const r = mulberry32(11);
    for (let i = 0; i < 40; i++) {
      const m = { mu: r() * 3, sd: 0.6 + r() * 1.2 };
      expect(trapezoidAuc(rocCurve(m, 1200))).toBeCloseTo(aucBinormal(m), 3);
    }
  });

  it('moves sensitivity and specificity in opposite directions as the cut-off rises', () => {
    const m = { mu: 1.6, sd: 1 };
    const low = operatingPoint(-0.5, m);
    const high = operatingPoint(1.5, m);
    expect(high.sensitivity).toBeLessThan(low.sensitivity);
    expect(high.specificity).toBeGreaterThan(low.specificity);
  });

  it('point LR equals the ROC slope and interval LRs straddle it', () => {
    const m = { mu: 1.2, sd: 1.3 };
    const t = 0.8;
    const h = 1e-4;
    const a = operatingPoint(t + h, m);
    const b = operatingPoint(t - h, m);
    const slope = (b.sensitivity - a.sensitivity) / (a.specificity - b.specificity);
    expect(pointLr(t, m)).toBeCloseTo(slope, 4);
    expect(intervalLr(t - 0.01, t + 0.01, m)).toBeCloseTo(pointLr(t, m), 2);
  });

  it('places the Youden optimum where sensitivity + specificity is maximal', () => {
    const m = { mu: 2, sd: 1 };
    const best = youdenThreshold(m);
    expect(best.threshold).toBeCloseTo(1, 2); // equal variances → midpoint
  });
});

describe('Fagan nomogram geometry', () => {
  it('keeps pre-test, LR and post-test points on one straight line (property)', () => {
    const r = mulberry32(5);
    for (let i = 0; i < 1000; i++) {
      const pre = r() * 0.99 + 0.005;
      const lr = Math.exp(r() * 12 - 6);
      const post = nomogramPost(pre, lr);
      expect(post).toBeCloseTo(postTestProb(pre, lr), 10);
      const left = nomo.preToU(pre);
      const mid = nomo.lrToU(lr);
      const right = nomo.postToU(post);
      expect(mid - left).toBeCloseTo(right - mid, 8);
    }
  });

  it('inverts its axis transforms', () => {
    expect(nomo.uToPre(nomo.preToU(0.3))).toBeCloseTo(0.3, 12);
    expect(nomo.uToLr(nomo.lrToU(7))).toBeCloseTo(7, 10);
  });
});

describe('threshold model (Pauker–Kassirer)', () => {
  const base = { benefit: 10, harm: 2, testRisk: 0, sensitivity: 0.9, specificity: 0.8 };

  it('puts the no-test threshold at H/(B+H)', () => {
    expect(treatmentThreshold(10, 2)).toBeCloseTo(1 / 6);
  });

  it('orders thresholds and equalises expected utility at each one', () => {
    const t = thresholds(base);
    expect(t.testUseful).toBe(true);
    expect(t.testing).toBeLessThan(t.noTest);
    expect(t.noTest).toBeLessThan(t.treatment);
    const atTest = expectedUtility(t.testing, base);
    expect(atTest.test).toBeCloseTo(atTest.withhold, 10);
    const atTreat = expectedUtility(t.treatment, base);
    expect(atTreat.test).toBeCloseTo(atTreat.treat, 10);
  });

  it('picks the strategy with the highest expected utility (property)', () => {
    const r = mulberry32(21);
    for (let i = 0; i < 500; i++) {
      const inputs = {
        benefit: 1 + r() * 20,
        harm: 0.5 + r() * 10,
        testRisk: r() * 0.5,
        sensitivity: 0.5 + r() * 0.49,
        specificity: 0.5 + r() * 0.49,
      };
      const p = r();
      const eu = expectedUtility(p, inputs);
      const chosen = bestStrategy(p, inputs);
      const max = Math.max(eu.withhold, eu.test, eu.treat);
      expect(eu[chosen]).toBeCloseTo(max, 6);
    }
  });

  it('declares a test useless when its risk outweighs any information gain', () => {
    const t = thresholds({ ...base, testRisk: 5 });
    expect(t.testUseful).toBe(false);
    expect(t.testing).toBeCloseTo(t.noTest);
  });
});

describe('combining tests', () => {
  it('reduces to the textbook formulas under independence', () => {
    const c = combineTests({ sn1: 0.8, sp1: 0.9, sn2: 0.7, sp2: 0.95 });
    expect(c.series.sensitivity).toBeCloseTo(0.56);
    expect(c.series.specificity).toBeCloseTo(1 - 0.1 * 0.05);
    expect(c.parallel.sensitivity).toBeCloseTo(1 - 0.2 * 0.3);
    expect(c.parallel.specificity).toBeCloseTo(0.855);
    expect(c.lrBothPositive).toBeCloseTo(c.lrBothPositiveNaive, 10);
  });

  it('shrinks the joint LR when results are positively correlated', () => {
    const indep = combineTests({ sn1: 0.85, sp1: 0.8, sn2: 0.85, sp2: 0.8 });
    const dep = combineTests({ sn1: 0.85, sp1: 0.8, sn2: 0.85, sp2: 0.8, rhoD: 0.5, rhoN: 0.5 });
    expect(dep.lrBothPositive).toBeLessThan(indep.lrBothPositive);
    // perfectly correlated identical tests add nothing: LR = single-test LR
    const same = combineTests({ sn1: 0.85, sp1: 0.8, sn2: 0.85, sp2: 0.8, rhoD: 1, rhoN: 1 });
    expect(same.lrBothPositive).toBeCloseTo(lrPositive(0.85, 0.8), 10);
  });

  it('respects probability bounds (property)', () => {
    const r = mulberry32(8);
    for (let i = 0; i < 1000; i++) {
      const a = r();
      const b = r();
      const j = jointBoth(a, b, r() * 2 - 1);
      expect(j).toBeGreaterThanOrEqual(Math.max(0, a + b - 1) - 1e-12);
      expect(j).toBeLessThanOrEqual(Math.min(a, b) + 1e-12);
    }
  });
});

describe('biological variation', () => {
  it('computes reference change values', () => {
    // creatinine: CVI 5.95%, assume CVA 3% → ≈18.5%
    expect(rcv(3, 5.95)).toBeCloseTo(18.47, 1);
    const ln = rcvLogNormal(3, 42.2); // CRP: rise must exceed fall
    expect(ln.up).toBeGreaterThan(-ln.down);
    expect(ln.down).toBeGreaterThan(-100);
  });

  it('computes multiplicity and other helpers', () => {
    expect(pAnyAbnormal(1)).toBeCloseTo(0.05);
    expect(pAnyAbnormal(14)).toBeCloseTo(0.5123, 3);
    expect(pAnyAbnormal(20)).toBeCloseTo(0.6415, 3);
    expect(percentChange(100, 120)).toBeCloseTo(20);
    expect(indexOfIndividuality(5.95, 14.7)).toBeCloseTo(0.405, 3);
  });
});
