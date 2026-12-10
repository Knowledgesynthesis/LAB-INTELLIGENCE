import { describe, expect, it } from 'vitest';
import { alertMetrics } from './math/alerts';
import { classifyTroponin, dimerThreshold, pePathway, troponinAssays } from './pathways';

const tnt = troponinAssays[0];

describe('hs-troponin 0/1-h algorithm (Elecsys hs-cTnT)', () => {
  it('rules out a very low value only after 3 hours of symptoms', () => {
    expect(classifyTroponin(tnt, 4, null, true).title).toBe('Rule-out');
    expect(classifyTroponin(tnt, 4, null, false).title).toBe('Needs a 1-h sample');
  });
  it('applies the 0/1-h rule-out, rule-in and observe zones', () => {
    expect(classifyTroponin(tnt, 7, 8, false).title).toBe('Rule-out');
    expect(classifyTroponin(tnt, 7, 13, false).title).toBe('Rule-in');
    expect(classifyTroponin(tnt, 60, null, false).title).toBe('Rule-in');
    expect(classifyTroponin(tnt, 20, 21, false).title).toBe('Observe');
    expect(classifyTroponin(tnt, 11, 14, false).title).toBe('Observe');
  });
});

describe('PE pathway', () => {
  const base = { percPositive: 0, rule: 'years' as const, yearsCount: 0, age: 40, dimer: null };
  it('sends high probability straight to imaging', () => {
    expect(pePathway({ ...base, gestalt: 'high' }).stage).toBe('imaging');
  });
  it('stops after a negative PERC at low probability', () => {
    expect(pePathway({ ...base, gestalt: 'low' }).title).toMatch(/excluded/);
  });
  it('uses YEARS and age-adjusted thresholds', () => {
    expect(dimerThreshold('years', 0, 40)).toBe(1000);
    expect(dimerThreshold('years', 2, 40)).toBe(500);
    expect(dimerThreshold('age', 0, 72)).toBe(720);
    expect(dimerThreshold('age', 0, 45)).toBe(500);
    expect(pePathway({ ...base, gestalt: 'low', percPositive: 1, dimer: 900 }).title).toMatch(/excluded/);
    expect(pePathway({ ...base, gestalt: 'intermediate', yearsCount: 1, dimer: 600 }).stage).toBe('imaging');
  });
});

describe('alert burden', () => {
  it('reproduces the external validation of the proprietary sepsis model', () => {
    const m = alertMetrics(1000, 0.07, 0.33, 0.83);
    expect(m.ppv).toBeCloseTo(0.127, 2);
    expect(m.alerts / 1000).toBeCloseTo(0.18, 2);
    expect(m.missed / (1000 * 0.07)).toBeCloseTo(0.67, 2);
  });
});
