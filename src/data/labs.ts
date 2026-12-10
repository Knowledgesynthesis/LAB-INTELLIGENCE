export interface LabMeta {
  id: string;
  title: string;
  summary: string;
  /** lesson that teaches the idea behind the lab */
  lesson: string;
}

export const labs: LabMeta[] = [
  { id: 'bayes', title: 'Bayes calculator', summary: 'Pre-test probability + a real test result → post-test probability, shown as 1,000 people.', lesson: 'likelihood-ratios' },
  { id: 'predictive-values', title: 'Predictive values', summary: 'Watch PPV and NPV move as prevalence changes, for published tests.', lesson: 'predictive-values' },
  { id: 'nomogram', title: 'Fagan nomogram', summary: 'Drag the line, then chain several results in sequence.', lesson: 'sequential' },
  { id: 'combine', title: 'Combining tests', summary: 'Series versus parallel testing, and what correlation does to certainty.', lesson: 'sequential' },
  { id: 'thresholds', title: 'Test and treatment thresholds', summary: 'Benefit, harm and test accuracy decide when testing can change management.', lesson: 'thresholds' },
  { id: 'roc', title: 'ROC and cut-offs', summary: 'Move a cut-off, see the trade-off, AUC and predictive values.', lesson: 'roc' },
  { id: 'variation', title: 'Is the change real?', summary: 'Reference change values for 22 analytes, multiple testing and regression to the mean.', lesson: 'variation' },
  { id: 'preanalytic', title: 'Pre-analytic detective', summary: 'Twelve spurious results. Spot the artefact before treating the number.', lesson: 'preanalytic' },
  { id: 'alerts', title: 'Alerts and AI models', summary: 'Alert burden, PPV and calibration for any rule, score or model.', lesson: 'decision-support' },
];

export const labById = (id: string | undefined) => labs.find((l) => l.id === id);
