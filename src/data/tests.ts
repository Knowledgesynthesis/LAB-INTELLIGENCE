import type { SourceId } from './sources';

/** Published accuracy estimates used throughout the course (all verified against the source). */
export interface TestAccuracy {
  id: string;
  test: string;
  target: string;
  setting: string;
  sensitivity: number;
  specificity: number;
  /** typical pre-test probability in that setting, used as a lab default */
  typicalPrevalence: number;
  note?: string;
  source: SourceId;
}

export const testLibrary: TestAccuracy[] = [
  {
    id: 'radt',
    test: 'Rapid strep antigen test',
    target: 'Group A strep pharyngitis',
    setting: 'Children with sore throat',
    sensitivity: 0.856,
    specificity: 0.954,
    typicalPrevalence: 0.3,
    note: 'Cochrane: 105 studies, 58,244 children; median prevalence 29.5%.',
    source: 'cohen2016',
  },
  {
    id: 'covid-ag-sympt',
    test: 'SARS-CoV-2 rapid antigen',
    target: 'SARS-CoV-2 infection',
    setting: 'Symptomatic people',
    sensitivity: 0.73,
    specificity: 0.991,
    typicalPrevalence: 0.2,
    source: 'dinnes2022',
  },
  {
    id: 'covid-ag-asympt',
    test: 'SARS-CoV-2 rapid antigen',
    target: 'SARS-CoV-2 infection',
    setting: 'Asymptomatic screening',
    sensitivity: 0.547,
    specificity: 0.997,
    typicalPrevalence: 0.01,
    source: 'dinnes2022',
  },
  {
    id: 'bnp',
    test: 'BNP ≥100 pg/mL',
    target: 'Heart failure',
    setting: 'Emergency department, acute dyspnoea',
    sensitivity: 0.9,
    specificity: 0.76,
    typicalPrevalence: 0.47,
    note: 'Breathing Not Properly study (n = 1,586).',
    source: 'maisel2002',
  },
  {
    id: 'pct',
    test: 'Procalcitonin',
    target: 'Sepsis vs non-infectious SIRS',
    setting: 'Critically ill adults',
    sensitivity: 0.77,
    specificity: 0.79,
    typicalPrevalence: 0.5,
    note: 'Very high heterogeneity (I² 96%); thresholds varied between studies.',
    source: 'wacker2013',
  },
  {
    id: 'ddimer',
    test: 'D-dimer (ELISA)',
    target: 'Pulmonary embolism',
    setting: 'Suspected PE',
    sensitivity: 0.95,
    specificity: 0.39,
    typicalPrevalence: 0.15,
    note: 'Specificity derived from the reported LR− of 0.13. Specificity falls with age.',
    source: 'stein2004',
  },
  {
    id: 'ddimer-conv-80',
    test: 'D-dimer, fixed 500 cut-off',
    target: 'Venous thromboembolism',
    setting: 'Age > 80 years',
    sensitivity: 0.996,
    specificity: 0.147,
    typicalPrevalence: 0.15,
    source: 'schouten2013',
  },
  {
    id: 'ddimer-age-80',
    test: 'D-dimer, age-adjusted cut-off',
    target: 'Venous thromboembolism',
    setting: 'Age > 80 years',
    sensitivity: 0.97,
    specificity: 0.352,
    typicalPrevalence: 0.15,
    source: 'schouten2013',
  },
  {
    id: 'perc',
    test: 'PERC (any criterion present = positive)',
    target: 'Pulmonary embolism',
    setting: 'ED patients with low gestalt',
    sensitivity: 0.96,
    specificity: 0.27,
    typicalPrevalence: 0.05,
    note: 'First validation cohort. Valid only when pre-test probability is <15%.',
    source: 'kline2004',
  },
  {
    id: 'hba1c',
    test: 'HbA1c ≥6.5%',
    target: 'Type 2 diabetes (vs OGTT)',
    setting: 'Screening, African populations',
    sensitivity: 0.577,
    specificity: 0.923,
    typicalPrevalence: 0.08,
    note: 'HbA1c misses many people diagnosed by OGTT; performance varies by population.',
    source: 'chivese2022',
  },
];

export const testById = (id: string) => testLibrary.find((t) => t.id === id);

/** Interval likelihood ratios for serum ferritin, iron deficiency in anaemic adults > 65 y (bone-marrow reference). */
export const ferritinIntervals: Array<{ range: string; lr: number }> = [
  { range: '≤18 µg/L', lr: 41.47 },
  { range: '>18–45 µg/L', lr: 3.12 },
  { range: '>45–100 µg/L', lr: 0.46 },
  { range: '>100 µg/L', lr: 0.13 },
];
