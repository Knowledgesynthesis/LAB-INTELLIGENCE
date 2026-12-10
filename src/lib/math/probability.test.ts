import { describe, expect, it } from 'vitest';
import {
  chainPostTest,
  lrNegative,
  lrNeeded,
  lrPositive,
  lrStrength,
  mcgeeEstimate,
  metricsFromCounts,
  naturalFrequencies,
  npv,
  postTestProb,
  ppv,
  toOdds,
  toProb,
} from './probability';
import { mulberry32 } from './rng';

describe('odds and probability', () => {
  it('converts both ways', () => {
    expect(toOdds(0.5)).toBe(1);
    expect(toOdds(0.2)).toBeCloseTo(0.25);
    expect(toProb(3)).toBeCloseTo(0.75);
    expect(toOdds(1)).toBe(Infinity);
    expect(toProb(Infinity)).toBe(1);
    expect(toOdds(1.2)).toBeNaN();
    expect(toProb(-1)).toBeNaN();
  });

  it('round-trips random values', () => {
    const r = mulberry32(1);
    for (let i = 0; i < 500; i++) {
      const p = r() * 0.998 + 0.001;
      expect(toProb(toOdds(p))).toBeCloseTo(p, 12);
    }
  });
});

describe('likelihood ratios', () => {
  it('computes LR+ and LR− from sensitivity and specificity', () => {
    expect(lrPositive(0.9, 0.76)).toBeCloseTo(3.75); // BNP 100 pg/mL (Maisel 2002)
    expect(lrNegative(0.9, 0.76)).toBeCloseTo(0.1316, 3);
    expect(lrPositive(0.856, 0.954)).toBeCloseTo(18.6, 1); // RADT (Cohen 2016)
    expect(lrPositive(1, 1)).toBe(Infinity);
    expect(lrNegative(1, 0.5)).toBe(0);
    expect(lrPositive(0, 1)).toBeNaN();
  });

  it('classifies strength per Jaeschke 1994', () => {
    expect(lrStrength(12)).toBe('large');
    expect(lrStrength(0.08)).toBe('large');
    expect(lrStrength(6)).toBe('moderate');
    expect(lrStrength(0.15)).toBe('moderate');
    expect(lrStrength(3)).toBe('small');
    expect(lrStrength(1.4)).toBe('minimal');
  });
});

describe('post-test probability', () => {
  it('matches worked examples used in the course', () => {
    expect(postTestProb(0.3, 5)).toBeCloseTo(0.6818, 4); // old glossary said 72% — wrong
    expect(postTestProb(0.8, 0.2)).toBeCloseTo(0.4444, 4); // old quiz keyed 50% — wrong
    expect(ppv(0.001, 1, 0.95)).toBeCloseTo(0.0196, 4); // Casscells 1978
  });

  it('handles certainty and contradictions without crashing', () => {
    expect(postTestProb(0, 10)).toBe(0);
    expect(postTestProb(1, 0.1)).toBe(1);
    expect(postTestProb(1, 0)).toBeNaN();
    expect(postTestProb(0, Infinity)).toBeNaN();
    expect(postTestProb(0.5, Infinity)).toBe(1);
    expect(postTestProb(0.5, -1)).toBeNaN();
    expect(postTestProb(Number.NaN, 2)).toBeNaN();
  });

  it('agrees with PPV/NPV for random tests (property)', () => {
    const r = mulberry32(42);
    for (let i = 0; i < 2000; i++) {
      const prev = r() * 0.98 + 0.01;
      const sn = r() * 0.98 + 0.01;
      const sp = r() * 0.98 + 0.01;
      expect(postTestProb(prev, lrPositive(sn, sp))).toBeCloseTo(ppv(prev, sn, sp), 10);
      expect(1 - postTestProb(prev, lrNegative(sn, sp))).toBeCloseTo(npv(prev, sn, sp), 10);
    }
  });

  it('is monotonic in the LR and the pre-test probability (property)', () => {
    const r = mulberry32(7);
    for (let i = 0; i < 1000; i++) {
      const p = r() * 0.98 + 0.01;
      const lr = Math.exp(r() * 8 - 4);
      expect(postTestProb(p, lr * 1.1)).toBeGreaterThan(postTestProb(p, lr));
      expect(postTestProb(Math.min(p + 0.005, 0.999), lr)).toBeGreaterThan(postTestProb(p, lr));
    }
  });

  it('chains LRs by multiplying odds', () => {
    expect(chainPostTest(0.2, [3, 4])).toBeCloseTo(postTestProb(0.2, 12), 12);
    expect(lrNeeded(0.2, 0.5)).toBeCloseTo(4);
  });

  it('keeps McGee’s shortcut within ~10 points of exact for pre-test 10–90%', () => {
    for (const lr of [2, 5, 10, 0.5, 0.2, 0.1]) {
      for (let p = 0.1; p <= 0.9; p += 0.05) {
        expect(Math.abs(mcgeeEstimate(p, lr) - postTestProb(p, lr))).toBeLessThan(0.1);
      }
    }
    expect(mcgeeEstimate(0.3, 5)).toBeCloseTo(0.6138, 3);
  });
});

describe('2×2 tables and natural frequencies', () => {
  it('derives all measures from counts', () => {
    const m = metricsFromCounts({ tp: 90, fn: 10, fp: 45, tn: 855 });
    expect(m.n).toBe(1000);
    expect(m.prevalence).toBeCloseTo(0.1);
    expect(m.sensitivity).toBeCloseTo(0.9);
    expect(m.specificity).toBeCloseTo(0.95);
    expect(m.ppv).toBeCloseTo(90 / 135);
    expect(m.npv).toBeCloseTo(855 / 865);
    expect(m.lrPos).toBeCloseTo(18);
  });

  it('builds frequency trees whose cells add up (property)', () => {
    const r = mulberry32(99);
    for (let i = 0; i < 1000; i++) {
      const n = [100, 1000, 10000][i % 3];
      const c = naturalFrequencies(n, r(), r(), r());
      expect(c.tp + c.fp + c.fn + c.tn).toBe(n);
      expect(Math.min(c.tp, c.fp, c.fn, c.tn)).toBeGreaterThanOrEqual(0);
    }
    expect(naturalFrequencies(1000, 0.001, 1, 0.95)).toEqual({ tp: 1, fn: 0, fp: 50, tn: 949 });
  });
});
