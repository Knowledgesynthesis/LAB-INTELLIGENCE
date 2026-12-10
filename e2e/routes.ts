export const lessons = [
  'base-rates',
  'accuracy',
  'predictive-values',
  'likelihood-ratios',
  'sequential',
  'thresholds',
  'roc',
  'variation',
  'preanalytic',
  'value',
  'pathways',
  'decision-support',
];
export const labs = ['bayes', 'predictive-values', 'nomogram', 'combine', 'thresholds', 'roc', 'variation', 'preanalytic', 'alerts'];
export const cases = ['chest-pain', 'pe', 'sepsis', 'asb', 'c-diff', 'thyroid', 'incidentaloma'];

export const routes = [
  '/',
  '/learn',
  ...lessons.map((l) => `/learn/${l}`),
  '/labs',
  ...labs.map((l) => `/labs/${l}`),
  '/cases',
  ...cases.map((c) => `/cases/${c}`),
  '/practice',
  '/practice?mode=lesson&lesson=roc',
  '/practice?mode=review',
  '/practice?mode=gym',
  '/reference',
  '/progress',
  '/no-such-page',
];
