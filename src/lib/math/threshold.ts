/**
 * Threshold model of Pauker & Kassirer (N Engl J Med 1980;302:1109-17).
 * Utilities are expressed relative to "withhold treatment" (= 0):
 *  - benefit: net gain from treating a patient who HAS the disease
 *  - harm:    net loss from treating a patient who does NOT have it
 *  - testRisk: expected loss from the test itself (complications, cost, delay), same units
 */
export interface ThresholdInputs {
  benefit: number;
  harm: number;
  testRisk: number;
  sensitivity: number;
  specificity: number;
}

export type Strategy = 'withhold' | 'test' | 'treat';

/** Probability at which treating and withholding are equally good: H / (B + H). */
export function treatmentThreshold(benefit: number, harm: number): number {
  return harm / (benefit + harm);
}

export function expectedUtility(p: number, i: ThresholdInputs): Record<Strategy, number> {
  return {
    withhold: 0,
    treat: p * i.benefit - (1 - p) * i.harm,
    test: p * i.sensitivity * i.benefit - (1 - p) * (1 - i.specificity) * i.harm - i.testRisk,
  };
}

export interface Thresholds {
  /** Below this, neither test nor treat. */
  testing: number;
  /** Above this, treat without testing. */
  treatment: number;
  /** Treatment threshold if no test were available. */
  noTest: number;
  /** False when the test is too risky or too inaccurate to ever be the best option. */
  testUseful: boolean;
}

export function thresholds(i: ThresholdInputs): Thresholds {
  const { benefit: B, harm: H, testRisk: R, sensitivity: sn, specificity: sp } = i;
  const noTest = treatmentThreshold(B, H);
  const testing = ((1 - sp) * H + R) / (sn * B + (1 - sp) * H);
  const treatment = (sp * H - R) / ((1 - sn) * B + sp * H);
  const testUseful = Number.isFinite(testing) && Number.isFinite(treatment) && testing < treatment;
  return testUseful ? { testing, treatment, noTest, testUseful } : { testing: noTest, treatment: noTest, noTest, testUseful };
}

export function bestStrategy(p: number, i: ThresholdInputs): Strategy {
  const t = thresholds(i);
  if (p < t.testing) return 'withhold';
  if (p > t.treatment) return 'treat';
  return t.testUseful ? 'test' : p < t.noTest ? 'withhold' : 'treat';
}
