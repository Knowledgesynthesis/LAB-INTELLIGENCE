export interface Term {
  term: string;
  definition: string;
  /** lesson id where the idea is taught */
  lesson?: string;
}

export const glossary: Term[] = [
  { term: 'Area under the ROC curve (AUC)', definition: 'Probability that a randomly chosen person with the disease has a more abnormal result than a randomly chosen person without it. Summarises ranking across all cut-offs; says nothing about calibration or PPV.', lesson: 'roc' },
  { term: 'Base rate', definition: 'How common the condition is in the group being tested before any test result is known. Synonym in a population: prevalence; in an individual: pre-test probability.', lesson: 'base-rates' },
  { term: 'Calibration', definition: 'Agreement between predicted and observed risk. A model can discriminate well (high AUC) yet be badly calibrated.', lesson: 'decision-support' },
  { term: 'Cascade of care', definition: 'A chain of tests and treatments triggered by an initial, often low-value, test or incidental finding.', lesson: 'value' },
  { term: 'Conditional dependence', definition: 'Correlation between two tests’ results within people who have (or do not have) the disease. Multiplying LRs of dependent tests overstates the evidence.', lesson: 'sequential' },
  { term: 'Diagnostic threshold (test / treatment)', definition: 'Probabilities at which the best action changes: below the testing threshold, neither test nor treat; above the treatment threshold, treat without testing (Pauker & Kassirer).', lesson: 'thresholds' },
  { term: 'Fagan nomogram', definition: 'Graphical form of Bayes’ theorem: a straight line from pre-test probability through the likelihood ratio gives the post-test probability.', lesson: 'sequential' },
  { term: 'False negative / false positive', definition: 'A negative result in someone with the disease / a positive result in someone without it.', lesson: 'accuracy' },
  { term: 'Hook effect', definition: 'Falsely low result in a one-step sandwich immunoassay when the analyte is extremely high (e.g. prolactin in macroprolactinoma). Dilution reveals the true value.', lesson: 'preanalytic' },
  { term: 'Heterophile antibodies', definition: 'Patient antibodies that bridge assay antibodies and create false (usually high) immunoassay results such as troponin or hCG.', lesson: 'preanalytic' },
  { term: 'Incorporation / verification bias', definition: 'Accuracy inflated because the test is part of the reference standard, or because only some patients (often test-positives) receive the reference standard.', lesson: 'accuracy' },
  { term: 'Index of individuality', definition: 'CVI / CVG. Below about 0.6, population reference intervals are insensitive to meaningful change within one person; compare serial results instead.', lesson: 'variation' },
  { term: 'Interval likelihood ratio', definition: 'Likelihood ratio for a range of results rather than for “above / below” a single cut-off. Keeps information that dichotomising throws away.', lesson: 'likelihood-ratios' },
  { term: 'Likelihood ratio (LR)', definition: 'How much more likely a result is in people with the disease than without it. LR+ = sensitivity / (1 − specificity); LR− = (1 − sensitivity) / specificity. Post-test odds = pre-test odds × LR.', lesson: 'likelihood-ratios' },
  { term: 'McGee shortcut', definition: 'For pre-test probabilities of 10–90%, LRs of 2, 5 and 10 add about 15, 30 and 45 percentage points; 0.5, 0.2 and 0.1 subtract the same.', lesson: 'likelihood-ratios' },
  { term: 'Natural frequencies', definition: 'Counts of people in a cohort (e.g. “10 of 1,000 have the disease; 9 of them test positive”). The best-supported format for Bayesian reasoning.', lesson: 'base-rates' },
  { term: 'Negative predictive value (NPV)', definition: 'Proportion of people with a negative result who do not have the disease. Falls as prevalence rises.', lesson: 'predictive-values' },
  { term: 'Odds', definition: 'Probability of an event divided by the probability it does not happen: p / (1 − p). A probability of 20% is odds of 1 : 4 (0.25).', lesson: 'likelihood-ratios' },
  { term: 'Overdiagnosis', definition: 'Correct diagnosis of a condition that would never have caused symptoms or death — harm without benefit (e.g. screen-detected small thyroid cancers).', lesson: 'value' },
  { term: 'PERC rule', definition: 'Eight criteria (age ≥50, heart rate ≥100, SaO₂ <95%, unilateral leg swelling, haemoptysis, recent surgery or trauma, prior VTE, hormone use). If all are absent in a patient with low (<15%) gestalt, PE needs no further testing.', lesson: 'pathways' },
  { term: 'Positive predictive value (PPV)', definition: 'Proportion of people with a positive result who have the disease. Rises with prevalence.', lesson: 'predictive-values' },
  { term: 'Pre-analytic error', definition: 'Error introduced before analysis: wrong patient, wrong tube, contamination, haemolysis, delays, improper storage. The commonest source of laboratory error.', lesson: 'preanalytic' },
  { term: 'Pre-test / post-test probability', definition: 'Probability of disease before / after a test result is taken into account.', lesson: 'likelihood-ratios' },
  { term: 'Prevalence', definition: 'Proportion of a population that has the condition at a given time.', lesson: 'predictive-values' },
  { term: 'Pseudohyperkalaemia', definition: 'Falsely high potassium from haemolysis, fist clenching, EDTA contamination, delayed or refrigerated samples, or very high platelet or white-cell counts.', lesson: 'preanalytic' },
  { term: 'Reference change value (RCV)', definition: 'Smallest difference between two serial results that is unlikely to be due to analytical and biological variation alone: √2 × Z × √(CVA² + CVI²).', lesson: 'variation' },
  { term: 'Reference interval', definition: 'Usually the central 95% of results in healthy reference individuals. By design, 5% of healthy people fall outside it.', lesson: 'variation' },
  { term: 'Regression to the mean', definition: 'Extreme measurements tend to be followed by less extreme ones, even without any intervention.', lesson: 'variation' },
  { term: 'ROC curve', definition: 'Plot of sensitivity against 1 − specificity across all possible cut-offs of a continuous test.', lesson: 'roc' },
  { term: 'Sensitivity', definition: 'Proportion of people with the disease who test positive: TP / (TP + FN).', lesson: 'accuracy' },
  { term: 'Series vs parallel testing', definition: 'Series: positive only if all tests are positive (raises specificity). Parallel: positive if any test is positive (raises sensitivity).', lesson: 'sequential' },
  { term: 'SnNOut / SpPIn', definition: 'Mnemonics: a negative result on a highly Sensitive test rules out; a positive result on a highly Specific test rules in. Unreliable when the other measure is poor — check the LR.', lesson: 'accuracy' },
  { term: 'Specificity', definition: 'Proportion of people without the disease who test negative: TN / (TN + FP).', lesson: 'accuracy' },
  { term: 'Spectrum bias', definition: 'Accuracy estimated in very sick versus very healthy people overstates performance in the intermediate patients seen in practice.', lesson: 'accuracy' },
  { term: 'YEARS algorithm', definition: 'PE pathway: three items (clinical signs of DVT, haemoptysis, PE the most likely diagnosis) plus D-dimer — threshold 1,000 ng/mL with no items, 500 ng/mL with any.', lesson: 'pathways' },
];
