import type { SourceId } from './sources';

export interface Unit {
  id: number;
  title: string;
  blurb: string;
}

export interface LessonMeta {
  id: string;
  unit: number;
  title: string;
  summary: string;
  minutes: number;
  /** what the learner can do afterwards */
  objectives: string[];
  /** related interactive labs */
  labs: string[];
}

const units: Unit[] = [
  { id: 1, title: 'Probability foundations', blurb: 'Base rates, the 2×2 table and why the same result means different things in different people.' },
  { id: 2, title: 'Bayesian reasoning', blurb: 'Odds, likelihood ratios, the nomogram, combining tests and deciding when a test is worth doing.' },
  { id: 3, title: 'Reading the numbers', blurb: 'Cut-offs and ROC curves, real versus random change, and results that are simply wrong.' },
  { id: 4, title: 'Stewardship in practice', blurb: 'Overuse and underuse, guideline pathways, and judging alerts, risk scores and AI.' },
];

const lessons: LessonMeta[] = [
  {
    id: 'base-rates',
    unit: 1,
    title: 'Why a positive result often isn’t',
    summary: 'Base rates decide what a result means. Natural frequencies make it obvious.',
    minutes: 12,
    objectives: [
      'Explain why most positives are false when a disease is rare',
      'Convert any test problem into natural frequencies',
      'Recognise the base-rate error in your own estimates',
    ],
    labs: ['bayes'],
  },
  {
    id: 'accuracy',
    unit: 1,
    title: 'Sensitivity, specificity and the 2×2 table',
    summary: 'What accuracy measures mean, where they come from, and how studies inflate them.',
    minutes: 14,
    objectives: [
      'Build a 2×2 table and derive sensitivity, specificity, PPV and NPV',
      'Apply SnNOut and SpPIn without over-trusting them',
      'Spot spectrum and verification bias in accuracy studies',
    ],
    labs: ['bayes'],
  },
  {
    id: 'predictive-values',
    unit: 1,
    title: 'Same test, different patients',
    summary: 'Predictive values move with prevalence. Screening and symptomatic testing are different worlds.',
    minutes: 12,
    objectives: [
      'Predict how PPV and NPV change with prevalence',
      'Decide when a negative or positive result needs confirmation',
      'Choose a test strategy that fits the setting',
    ],
    labs: ['predictive-values'],
  },
  {
    id: 'likelihood-ratios',
    unit: 2,
    title: 'Odds and likelihood ratios',
    summary: 'The single number that tells you how far a result moves probability.',
    minutes: 15,
    objectives: [
      'Convert between probability and odds',
      'Calculate post-test probability from a likelihood ratio',
      'Estimate at the bedside with McGee’s shortcut',
      'Use interval likelihood ratios instead of a single cut-off',
    ],
    labs: ['bayes', 'nomogram'],
  },
  {
    id: 'sequential',
    unit: 2,
    title: 'The nomogram and combining tests',
    summary: 'Reading Fagan’s nomogram, chaining results, and why correlated tests overstate certainty.',
    minutes: 14,
    objectives: [
      'Read post-test probability from a Fagan nomogram',
      'Chain independent results correctly',
      'Explain conditional dependence and series versus parallel testing',
    ],
    labs: ['nomogram', 'combine'],
  },
  {
    id: 'thresholds',
    unit: 2,
    title: 'Will this test change what you do?',
    summary: 'Test and treatment thresholds turn probabilities into decisions.',
    minutes: 14,
    objectives: [
      'Derive the treatment threshold from benefit and harm',
      'Identify when testing cannot change management',
      'Use rule-out tools only inside their intended probability range',
    ],
    labs: ['thresholds'],
  },
  {
    id: 'roc',
    unit: 3,
    title: 'Cut-offs, ROC curves and AUC',
    summary: 'Every cut-off trades sensitivity for specificity. AUC is not the whole story.',
    minutes: 15,
    objectives: [
      'Explain how moving a cut-off trades sensitivity for specificity',
      'Interpret AUC correctly — and know its limits',
      'Understand two-cut-off (rule-out / rule-in) strategies',
    ],
    labs: ['roc'],
  },
  {
    id: 'variation',
    unit: 3,
    title: 'Is the change real?',
    summary: 'Reference intervals, biological variation, reference change values and regression to the mean.',
    minutes: 14,
    objectives: [
      'Explain what a reference interval does and doesn’t mean',
      'Calculate whether a change between two results is significant',
      'Anticipate false "abnormals" from multiple testing',
    ],
    labs: ['variation'],
  },
  {
    id: 'preanalytic',
    unit: 3,
    title: 'When the result is wrong',
    summary: 'Most laboratory errors happen before the sample reaches the analyser. Learn the signatures.',
    minutes: 12,
    objectives: [
      'Recognise the patterns of common pre-analytic errors',
      'Identify assay interferences (biotin, heterophile antibodies, hook effect)',
      'Choose the right confirmatory step',
    ],
    labs: ['preanalytic'],
  },
  {
    id: 'value',
    unit: 4,
    title: 'Overuse, underuse and cascades',
    summary: 'Stewardship means the right test for the right patient — not just fewer tests.',
    minutes: 12,
    objectives: [
      'Quantify the harms of overuse and underuse',
      'Recognise cascades and how they start',
      'Run a five-question check before ordering',
    ],
    labs: ['thresholds'],
  },
  {
    id: 'pathways',
    unit: 4,
    title: 'Evidence-based testing pathways',
    summary: 'Current pathways for chest pain, pulmonary embolism, sepsis, urine, C. difficile and thyroid testing.',
    minutes: 18,
    objectives: [
      'Apply hs-troponin and PE pathways step by step',
      'Use procalcitonin and blood cultures as the 2026 sepsis guideline advises',
      'Avoid the classic low-value orders in urine, stool and thyroid testing',
    ],
    labs: ['bayes', 'thresholds'],
  },
  {
    id: 'decision-support',
    unit: 4,
    title: 'Alerts, risk scores and AI',
    summary: 'The same Bayesian logic decides whether an alert helps or drowns clinicians.',
    minutes: 12,
    objectives: [
      'Predict alert burden and PPV from prevalence, sensitivity and specificity',
      'Distinguish discrimination from calibration',
      'Ask the right questions before trusting a model',
    ],
    labs: ['alerts'],
  },
];

export const curriculum = { units, lessons };

export function lessonById(id: string | undefined): LessonMeta | undefined {
  return lessons.find((l) => l.id === id);
}

export function lessonNeighbors(id: string): { prev?: LessonMeta; next?: LessonMeta } {
  const i = lessons.findIndex((l) => l.id === id);
  return { prev: i > 0 ? lessons[i - 1] : undefined, next: i >= 0 && i < lessons.length - 1 ? lessons[i + 1] : undefined };
}

export type { SourceId };
