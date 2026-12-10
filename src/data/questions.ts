import { combineTests } from '@/lib/math/combine';
import { chainPostTest, lrNegative, lrPositive, npv, postTestProb, ppv } from '@/lib/math/probability';
import { treatmentThreshold } from '@/lib/math/threshold';
import { pAnyAbnormal, rcv } from '@/lib/math/variation';
import type { SourceId } from './sources';

interface Base {
  id: string;
  lesson: string;
  prompt: string;
  explanation: string;
  sources?: SourceId[];
}

export interface McqQuestion extends Base {
  kind: 'mcq';
  options: string[];
  answer: number;
  /** options have a natural order (numbers, ranges) and are not shuffled */
  ordered?: boolean;
}

export interface NumericQuestion extends Base {
  kind: 'numeric';
  /** correct value in display units (percent when unit is '%') */
  answer: number;
  /** accepted absolute error, in display units */
  tolerance: number;
  unit: '%' | '';
  /** recomputes the answer from first principles; checked by the test suite */
  compute?: () => number;
}

export type Question = McqQuestion | NumericQuestion;

const pc = (p: number) => p * 100;

export const questions: Question[] = [
  // ── Lesson 1: base rates ──────────────────────────────────────────────
  {
    id: 'br-casscells',
    lesson: 'base-rates',
    kind: 'numeric',
    prompt:
      'A disease affects 1 in 1,000 people. A test detects every case and has a 5% false-positive rate. A randomly selected person tests positive. What is the probability they have the disease?',
    answer: 1.96,
    tolerance: 0.6,
    unit: '%',
    compute: () => pc(ppv(0.001, 1, 0.95)),
    explanation:
      'Of 1,000 people, 1 has the disease and tests positive. Of the 999 without it, about 50 test positive (5%). So 1 of ~51 positives is real: about 2%. In 2014 only 23% of physicians and students at a Boston teaching hospital got this right; the most common answer was 95%.',
    sources: ['casscells1978', 'manrai2014'],
  },
  {
    id: 'br-format',
    lesson: 'base-rates',
    kind: 'mcq',
    prompt: 'Which way of presenting test information most reliably improves Bayesian reasoning in clinicians and patients?',
    options: [
      'Conditional probabilities, e.g. “P(positive | disease) = 0.9, P(disease) = 0.01”',
      'Natural frequencies, e.g. “of 1,000 people, 10 have it and 9 test positive”',
      'Verbal labels, e.g. “the disease is rare, but the test is very accurate”',
      'Relative risks, e.g. “a positive result raises the risk ninefold”',
    ],
    answer: 1,
    explanation:
      'Natural frequencies keep the base rate visible, so the arithmetic becomes counting. A meta-analysis of 35 articles (226 performance estimates) confirmed the effect, and found that visual aids such as icon arrays improve performance further.',
    sources: ['gigerenzer1995', 'mcdowell2017'],
  },
  {
    id: 'br-mammo',
    lesson: 'base-rates',
    kind: 'numeric',
    prompt:
      'Of 1,000 women screened, 10 have breast cancer. The test is positive in 9 of those 10, and falsely positive in 89 of the 990 without cancer. What percentage of women with a positive result have cancer?',
    answer: 9.2,
    tolerance: 1,
    unit: '%',
    compute: () => pc(9 / (9 + 89)),
    explanation: 'Positives = 9 true + 89 false = 98. Only 9 of 98 (about 9%) have cancer. The false positives come from the far larger group without disease.',
  },
  {
    id: 'br-morgan',
    lesson: 'base-rates',
    kind: 'mcq',
    prompt: 'In a 2021 survey of 553 US practitioners, how did their estimates of disease probability after a positive test compare with the evidence?',
    options: [
      'Close to the evidence-based ranges in most scenarios',
      'Consistently too low, especially after positive results',
      'Consistently far too high, after both positive and negative results',
      'Too high among trainees, but accurate among attending physicians',
    ],
    answer: 2,
    explanation:
      'Pre-test probability was overestimated in every scenario, and post-test estimates were inflated after both positive and negative results — e.g. about 50% for breast cancer after a positive mammogram, against 3–9% in the evidence. Respondents were residents, attending physicians, nurse practitioners and physician assistants.',
    sources: ['morgan2021'],
  },
  {
    id: 'br-screening',
    lesson: 'base-rates',
    kind: 'mcq',
    prompt: 'Why does a positive result usually mean less in screening than in a symptomatic patient, even with the same test?',
    options: [
      'Fewer people have the disease, so false positives outnumber true positives',
      'Screening samples are run in batches, which adds analytical error',
      'Screening programmes use a lower cut-off, so more results are positive',
      'Healthy people have more variable results, which lowers specificity',
    ],
    answer: 0,
    explanation:
      'The base rate drives the ratio of true to false positives. (Accuracy can also shift between settings — spectrum effects — but the dominant reason is prevalence.)',
  },

  // ── Lesson 2: accuracy ────────────────────────────────────────────────
  {
    id: 'acc-sens',
    lesson: 'accuracy',
    kind: 'numeric',
    prompt: 'In a study, 180 of 200 patients with the disease test positive, and 720 of 800 patients without it test negative. What is the sensitivity?',
    answer: 90,
    tolerance: 0.5,
    unit: '%',
    compute: () => pc(180 / 200),
    explanation: 'Sensitivity = true positives / everyone with the disease = 180 / 200 = 90%. (Specificity = 720 / 800 = 90%.)',
  },
  {
    id: 'acc-lr',
    lesson: 'accuracy',
    kind: 'numeric',
    prompt: 'Using the same study (sensitivity 90%, specificity 90%), what is the positive likelihood ratio?',
    answer: 9,
    tolerance: 0.3,
    unit: '',
    compute: () => lrPositive(0.9, 0.9),
    explanation: 'LR+ = sensitivity / (1 − specificity) = 0.90 / 0.10 = 9. A positive result is 9 times more likely in someone with the disease than without it.',
  },
  {
    id: 'acc-snnout',
    lesson: 'accuracy',
    kind: 'mcq',
    prompt: '“SnNOut”: a negative result on a highly sensitive test rules the disease out. What is the most important caveat?',
    options: [
      'It applies to laboratory tests, but not to clinical signs or symptoms',
      'How far a negative lowers probability depends on LR− and pre-test probability',
      'It holds only where prevalence is above 50%, as in specialist clinics',
      'It holds only if sensitivity was exactly 100% in the validation study',
    ],
    answer: 1,
    explanation:
      'LR− = (1 − sensitivity) / specificity. With sensitivity 95% and specificity 30%, LR− is 0.17 — a moderate shift, not a rule-out — and from a high pre-test probability even a small LR− can leave disease likely. Pewsner et al. showed that SnNOut and SpPIn can mislead when the other accuracy measure is low.',
    sources: ['pewsner2004'],
  },
  {
    id: 'acc-spectrum',
    lesson: 'accuracy',
    kind: 'mcq',
    prompt: 'A new test is evaluated by comparing 100 patients with advanced disease against 100 healthy volunteers. What should you expect when it is used in real clinical practice?',
    options: [
      'The same accuracy, because sensitivity and specificity are fixed',
      'Higher accuracy, because real patients have more severe disease',
      'Lower accuracy: extreme groups make a test look better (spectrum bias)',
      'Lower specificity, but sensitivity will stay the same',
    ],
    answer: 2,
    explanation:
      'Clear-cut cases and healthy controls are easy to separate. Case–control designs overestimated diagnostic performance about threefold (relative diagnostic odds ratio 3.0) compared with studies in a clinical population.',
    sources: ['ransohoff1978', 'lijmer1999'],
  },
  {
    id: 'acc-variation',
    lesson: 'accuracy',
    kind: 'mcq',
    prompt: 'Which statement about sensitivity and specificity is correct?',
    options: [
      'They are fixed properties of a test, the same in every population',
      'They vary with case-mix and setting, including with prevalence',
      'Specificity varies between settings, but sensitivity does not',
      'They change only when a different reference standard is used',
    ],
    answer: 1,
    explanation:
      'Leeflang et al. found sensitivity or specificity shifted by up to 40 percentage points across prevalence within the same review, and specificity tended to be lower where prevalence was higher. Use accuracy estimates from patients like yours.',
    sources: ['leeflang2013'],
  },

  // ── Lesson 3: predictive values ───────────────────────────────────────
  {
    id: 'pv-radt-ppv',
    lesson: 'predictive-values',
    kind: 'numeric',
    prompt:
      'A rapid strep antigen test has sensitivity 86% and specificity 95%. In children with sore throat, about 30% have group A strep. What is the PPV?',
    answer: 88,
    tolerance: 1.5,
    unit: '%',
    compute: () => pc(ppv(0.3, 0.86, 0.95)),
    explanation: 'True positives 0.30 × 0.86 = 0.258; false positives 0.70 × 0.05 = 0.035. PPV = 0.258 / 0.293 ≈ 88%.',
    sources: ['cohen2016'],
  },
  {
    id: 'pv-radt-npv',
    lesson: 'predictive-values',
    kind: 'numeric',
    prompt: 'Same test and setting (sensitivity 86%, specificity 95%, prevalence 30%). What percentage of children with a NEGATIVE result actually have group A strep?',
    answer: 5.9,
    tolerance: 1,
    unit: '%',
    compute: () => pc(1 - npv(0.3, 0.86, 0.95)),
    explanation:
      'False negatives 0.30 × 0.14 = 0.042; true negatives 0.70 × 0.95 = 0.665. 0.042 / 0.707 ≈ 6% of negatives are missed infections — the reason IDSA advises a back-up throat culture after a negative rapid test in children and adolescents, but not routinely in adults, where prevalence is lower.',
    sources: ['shulman2012'],
  },
  {
    id: 'pv-antigen',
    lesson: 'predictive-values',
    kind: 'mcq',
    prompt:
      'A SARS-CoV-2 rapid antigen test used for asymptomatic screening has sensitivity ~55% and specificity ~99.7%. Prevalence is 0.5%. How should you read a positive result?',
    options: [
      'Almost certainly true (PPV >95%): act on it',
      'About a coin flip (PPV ≈50%): confirm with laboratory PCR',
      'Almost certainly false (PPV <5%): disregard it',
      'Uninterpretable without the viral load: repeat the antigen test',
    ],
    answer: 1,
    explanation:
      'True positives 0.005 × 0.55 = 0.00275; false positives 0.995 × 0.003 = 0.00299. PPV ≈ 48%, so confirm with a laboratory molecular test before acting. Even 99.7% specificity cannot overcome a 0.5% base rate. In symptomatic people (prevalence often >20%) the same positive is very reliable.',
    sources: ['dinnes2022'],
  },
  {
    id: 'pv-direction',
    lesson: 'predictive-values',
    kind: 'mcq',
    prompt: 'As the prevalence of a disease increases (same test), what happens?',
    options: ['PPV falls and NPV rises', 'Both stay constant', 'PPV rises and NPV falls', 'Both rise'],
    answer: 2,
    explanation: 'More disease means more true positives relative to false positives (PPV up) and more missed cases among negatives (NPV down).',
  },
  {
    id: 'pv-rare',
    lesson: 'predictive-values',
    kind: 'numeric',
    prompt: 'A test with sensitivity 90% and specificity 90% is used where prevalence is 1%. What is the PPV?',
    answer: 8.3,
    tolerance: 1,
    unit: '%',
    compute: () => pc(ppv(0.01, 0.9, 0.9)),
    explanation: 'True positives 0.009; false positives 0.099. PPV = 0.009 / 0.108 ≈ 8%. A “90% accurate” test is wrong about 11 times in 12 when it says positive here.',
  },

  // ── Lesson 4: likelihood ratios ───────────────────────────────────────
  {
    id: 'lr-post-1',
    lesson: 'likelihood-ratios',
    kind: 'numeric',
    prompt: 'Pre-test probability is 30% and the result has a likelihood ratio of 5. What is the post-test probability?',
    answer: 68.2,
    tolerance: 1.5,
    unit: '%',
    compute: () => pc(postTestProb(0.3, 5)),
    explanation: 'Odds = 0.3 / 0.7 = 0.43. × 5 = 2.14. Probability = 2.14 / 3.14 ≈ 68%.',
  },
  {
    id: 'lr-post-2',
    lesson: 'likelihood-ratios',
    kind: 'numeric',
    prompt: 'Pre-test probability is 80% and a negative result has LR 0.2. What is the post-test probability?',
    answer: 44.4,
    tolerance: 1.5,
    unit: '%',
    compute: () => pc(postTestProb(0.8, 0.2)),
    explanation: 'Odds = 0.8 / 0.2 = 4. × 0.2 = 0.8. Probability = 0.8 / 1.8 ≈ 44%. A “moderate” LR cannot rule out a disease you already thought likely.',
  },
  {
    id: 'lr-bnp',
    lesson: 'likelihood-ratios',
    kind: 'numeric',
    prompt: 'BNP ≥100 pg/mL for heart failure in breathless ED patients: sensitivity 90%, specificity 76%. What is the negative likelihood ratio?',
    answer: 0.13,
    tolerance: 0.02,
    unit: '',
    compute: () => lrNegative(0.9, 0.76),
    explanation: 'LR− = (1 − 0.90) / 0.76 ≈ 0.13 — a moderately strong result against heart failure.',
    sources: ['maisel2002'],
  },
  {
    id: 'lr-mcgee',
    lesson: 'likelihood-ratios',
    kind: 'mcq',
    prompt: 'With McGee’s bedside shortcut (pre-test 10–90%), roughly how much does a likelihood ratio of 5 change probability?',
    options: ['About +15 percentage points', 'About +30 percentage points', 'About +45 percentage points', 'It multiplies the probability by 5'],
    ordered: true,
    answer: 1,
    explanation: 'LR 2, 5, 10 → about +15, +30, +45 points; LR 0.5, 0.2, 0.1 → about −15, −30, −45 points. LRs multiply odds, never probabilities.',
    sources: ['mcgee2002'],
  },
  {
    id: 'lr-ferritin',
    lesson: 'likelihood-ratios',
    kind: 'mcq',
    prompt:
      'An anaemic 78-year-old has a ferritin of 30 µg/L. In older anaemic patients, interval LRs for iron deficiency are: ≤18 → 41; 18–45 → 3.1; 45–100 → 0.46; >100 → 0.13. What does this result do?',
    options: [
      'Rules iron deficiency out: 30 is above the usual cut-off of 15',
      'Confirms iron deficiency: any ferritin below 45 is diagnostic',
      'Raises the probability moderately: its interval LR is about 3',
      'Changes nothing: ferritin is unreliable in older adults',
    ],
    answer: 2,
    explanation: 'Its interval LR is 3.1. Interval likelihood ratios keep the information that a single “normal above 15” cut-off throws away: a ferritin of 30 is evidence for, not against, iron deficiency in this population.',
    sources: ['guyatt1990'],
  },
  {
    id: 'lr-ferritin-post',
    lesson: 'likelihood-ratios',
    kind: 'numeric',
    prompt: 'In the same cohort, 36% of anaemic older adults were iron deficient. Starting from 36%, what is the probability after a ferritin of 30 µg/L (LR 3.12)?',
    answer: 63.7,
    tolerance: 2,
    unit: '%',
    compute: () => pc(postTestProb(0.36, 3.12)),
    explanation: 'Odds 0.36 / 0.64 = 0.5625; × 3.12 = 1.755; probability = 1.755 / 2.755 ≈ 64%.',
    sources: ['guyatt1990'],
  },

  // ── Lesson 5: nomogram & combining ────────────────────────────────────
  {
    id: 'seq-fagan',
    lesson: 'sequential',
    kind: 'mcq',
    prompt: 'How do you read a post-test probability from a Fagan nomogram?',
    options: [
      'Draw a straight line from pre-test (left) through the LR (middle) to the right axis',
      'Multiply the left-axis value by the LR on the middle axis, then plot it on the right',
      'Draw a horizontal line from the pre-test probability across to the right axis',
      'Read the post-test probability off the middle axis, level with the LR',
    ],
    answer: 0,
    explanation: 'Draw a straight line from the pre-test probability on the left axis through the likelihood ratio on the middle axis, and read the post-test probability where it meets the right axis. The axes are scaled in log-odds so that the line performs the multiplication of odds by the likelihood ratio.',
    sources: ['fagan1975'],
  },
  {
    id: 'seq-chain',
    lesson: 'sequential',
    kind: 'numeric',
    prompt: 'Pre-test probability 10%. Test A is positive (LR 4), then an independent test B is positive (LR 3). What is the final probability?',
    answer: 57.1,
    tolerance: 2,
    unit: '%',
    compute: () => pc(chainPostTest(0.1, [4, 3])),
    explanation: 'Odds 0.111 × 4 × 3 = 1.33 → probability 57%. Each result’s post-test odds become the next pre-test odds — valid only if the tests are conditionally independent.',
  },
  {
    id: 'seq-dependence',
    lesson: 'sequential',
    kind: 'mcq',
    prompt: 'Two tests reflect the same underlying biology (for example, two markers of systemic inflammation). If you multiply their likelihood ratios, you will…',
    options: [
      'Get the correct combined likelihood ratio, as for any two tests',
      'Understate the evidence, because the second test adds information',
      'Overstate the evidence, because their results are correlated',
      'Make no error, provided both tests are individually accurate',
    ],
    answer: 2,
    explanation: 'Multiplying LRs assumes conditional independence. Correlated tests carry overlapping information, so the true joint LR is smaller than the product.',
  },
  {
    id: 'seq-series',
    lesson: 'sequential',
    kind: 'mcq',
    prompt: 'You call a patient positive only if BOTH of two tests are positive (series testing). Compared with either test alone, this…',
    options: ['Raises sensitivity and lowers specificity', 'Raises specificity and lowers sensitivity', 'Raises both', 'Lowers both'],
    answer: 1,
    explanation: 'Series testing confirms (fewer false positives) at the cost of more false negatives. Parallel testing (either positive) does the opposite.',
  },
  {
    id: 'seq-parallel',
    lesson: 'sequential',
    kind: 'numeric',
    prompt: 'Test A has sensitivity 80% and test B 70%, conditionally independent. You call the patient positive if EITHER is positive. Combined sensitivity?',
    answer: 94,
    tolerance: 1,
    unit: '%',
    compute: () => pc(combineTests({ sn1: 0.8, sp1: 0.9, sn2: 0.7, sp2: 0.9 }).parallel.sensitivity),
    explanation: 'Missed by both = 0.2 × 0.3 = 0.06, so combined sensitivity = 94%. Specificity falls (both must be negative).',
  },

  // ── Lesson 6: thresholds ──────────────────────────────────────────────
  {
    id: 'th-formula',
    lesson: 'thresholds',
    kind: 'numeric',
    prompt: 'Treating a patient who has the disease gives a net benefit of 4 units; treating someone without it causes net harm of 1 unit. Above what probability should you treat (no test available)?',
    answer: 20,
    tolerance: 0.5,
    unit: '%',
    compute: () => pc(treatmentThreshold(4, 1)),
    explanation: 'Treatment threshold = harm / (harm + benefit) = 1 / 5 = 20%. Safe, effective treatments have low thresholds; risky ones have high thresholds.',
    sources: ['pauker1980'],
  },
  {
    id: 'th-above',
    lesson: 'thresholds',
    kind: 'mcq',
    prompt: 'Your probability is above the treatment threshold, and no available test has an LR− strong enough to bring it below. What should you do?',
    options: [
      'Order the test anyway, to document the diagnosis before treating',
      'Treat without testing: no plausible result would change the decision',
      'Repeat the history and examination, then decide about testing',
      'Order two tests in parallel to maximise the chance of a negative',
    ],
    answer: 1,
    explanation: 'A test is only worth doing if a plausible result could move you across a threshold. (You may still test for other reasons, such as choosing a specific treatment.)',
    sources: ['pauker1980'],
  },
  {
    id: 'th-why',
    lesson: 'thresholds',
    kind: 'mcq',
    prompt: 'Which is the best reason to order a diagnostic test?',
    options: [
      'To be thorough, so that no possible diagnosis is missed',
      'To provide medicolegal protection if the outcome is poor',
      'Because a plausible result could change management',
      'Because the patient asked for it and would feel reassured',
    ],
    answer: 2,
    explanation: 'A test earns its place when a plausible result could move probability across a decision threshold. Physicians cite fear of litigation and patient requests as drivers of cascades, but only a result that can change a decision justifies the test’s costs and risks.',
    sources: ['ganguli2019'],
  },
  {
    id: 'th-perc',
    lesson: 'thresholds',
    kind: 'mcq',
    prompt: 'The PERC rule was built to identify patients whose probability of PE is below the testing threshold (estimated at 1.8% in its derivation). When can you apply it?',
    options: [
      'In any patient with pleuritic chest pain, whatever the gestalt',
      'Only when your gestalt already puts PE probability below ~15%',
      'Only after a negative D-dimer, as a second safety check',
      'In pregnancy, because D-dimer rises in normal pregnancy',
    ],
    answer: 1,
    explanation:
      'PERC has low specificity and only works as a rule-out in low-probability patients. The 2026 AHA/ACC PE guideline places it after a low (<15%) pre-test estimate; PROPER showed the strategy is safe in that group.',
    sources: ['kline2004', 'freund2018', 'creager2026'],
  },

  // ── Lesson 7: ROC ─────────────────────────────────────────────────────
  {
    id: 'roc-cutoff',
    lesson: 'roc',
    kind: 'mcq',
    prompt: 'For a test where higher values suggest disease, raising the cut-off (calling fewer results positive) will…',
    options: ['Raise sensitivity and specificity', 'Lower sensitivity and raise specificity', 'Raise sensitivity and lower specificity', 'Change neither'],
    answer: 1,
    explanation: 'Fewer positives means fewer false positives (specificity up) but more missed cases (sensitivity down) — moving left and down along the ROC curve.',
  },
  {
    id: 'roc-auc',
    lesson: 'roc',
    kind: 'mcq',
    prompt: 'A test has an AUC of 0.80. What does that mean?',
    options: [
      '80% of patients are classified correctly at the optimal cut-off',
      'The positive predictive value is 80% at the typical prevalence',
      'A random patient with disease outranks a random one without it 80% of the time',
      'Sensitivity and specificity are both 80% at the best cut-off point',
    ],
    answer: 2,
    explanation: 'AUC is the probability that a randomly chosen patient with the disease has a higher result than a randomly chosen patient without it. It summarises ranking across all cut-offs. It says nothing about calibration, the best cut-off, or the PPV at your prevalence.',
    sources: ['hanley1982'],
  },
  {
    id: 'roc-esm',
    lesson: 'roc',
    kind: 'mcq',
    prompt:
      'A widely used proprietary sepsis model had an AUC of 0.63 on external validation; at its alert threshold it flagged 18% of hospitalisations with a PPV of 12% and missed 67% of sepsis cases. What is the main lesson?',
    options: [
      'Proprietary models are inherently less accurate than open ones',
      'Developer-reported performance may not hold in your population',
      'An AUC of 0.63 is acceptable as long as the alerts are frequent',
      'Lowering the alert threshold would have solved the problem',
    ],
    answer: 1,
    explanation:
      'Demand external — ideally local — validation before relying on a model. External validation exposed much weaker discrimination than the developer reported. A 2026 multicentre validation of the updated model found better discrimination but still a PPV of only 0.13–0.26 and a high alert burden.',
    sources: ['wong2021', 'wong2026'],
  },
  {
    id: 'roc-two-cutoffs',
    lesson: 'roc',
    kind: 'mcq',
    prompt: 'Why do high-sensitivity troponin pathways use a rule-out cut-off, a rule-in cut-off and an “observe” zone in between?',
    options: [
      'No single cut-off gives both rule-out sensitivity and rule-in specificity',
      'Assays are too imprecise near zero for one cut-off to be trusted',
      'Two cut-offs cut laboratory workload by avoiding repeat samples',
      'Guidelines require a 3-hour observation period for every patient',
    ],
    answer: 0,
    explanation: 'A cut-off low enough for very high sensitivity (rule-out) has poor specificity, and vice versa. Two cut-offs let each decision use an operating point suited to it; the middle group gets repeat testing.',
    sources: ['byrne2023'],
  },
  {
    id: 'roc-slope',
    lesson: 'roc',
    kind: 'mcq',
    prompt: 'The likelihood ratio of a result exactly at a given cut-off equals…',
    options: [
      'The area under the curve up to that point',
      'The slope of the ROC curve at that point',
      'Sensitivity divided by specificity there',
      'The vertical distance from the diagonal',
    ],
    answer: 1,
    explanation: 'Steep near the origin (values far into the disease range give large LRs); flat near the top right (values in the normal range carry little evidence).',
  },

  // ── Lesson 8: variation ───────────────────────────────────────────────
  {
    id: 'var-multiplicity',
    lesson: 'variation',
    kind: 'numeric',
    prompt: 'A healthy person has 20 independent tests, each with a reference interval covering the central 95% of healthy people. What is the chance of at least one “abnormal” result?',
    answer: 64.2,
    tolerance: 1.5,
    unit: '%',
    compute: () => pc(pAnyAbnormal(20)),
    explanation: '1 − 0.95²⁰ ≈ 64%. Real panels are partly correlated, so the true figure is somewhat lower — but a lone, mildly abnormal result in a big panel is often noise.',
  },
  {
    id: 'var-rcv',
    lesson: 'variation',
    kind: 'numeric',
    prompt: 'Creatinine: within-person biological variation (CVI) 5.95%, analytical variation (CVA) 3%. Using RCV = 2.77 × √(CVA² + CVI²), what percentage change between two results is significant (95%, two-sided)?',
    answer: 18.5,
    tolerance: 1,
    unit: '%',
    compute: () => rcv(3, 5.95),
    explanation: '2.77 = √2 × 1.96. √(9 + 35.4) = 6.66; × 2.77 ≈ 18.5%. Smaller changes may be noise.',
    sources: ['fraser1989', 'ricos2014'],
  },
  {
    id: 'var-interpret',
    lesson: 'variation',
    kind: 'mcq',
    prompt: 'A stable outpatient’s creatinine goes from 80 to 92 µmol/L (+15%) between routine visits, both within the reference interval. Using the RCV of ~18.5%, what is the best interpretation?',
    options: [
      'A definite decline in kidney function that needs investigation',
      'Within expected variation: not, on its own, evidence of real change',
      'Probable laboratory error, so the sample should be repeated',
      'Irrelevant, because both values are inside the reference interval',
    ],
    answer: 1,
    explanation: 'A change below the RCV is compatible with noise. Changes above it can matter even when both values are “normal”. (Acute settings use different, outcome-based criteria such as KDIGO AKI.)',
  },
  {
    id: 'var-ii',
    lesson: 'variation',
    kind: 'mcq',
    prompt: 'Creatinine has a low index of individuality (CVI/CVG ≈ 0.4). What follows?',
    options: [
      'Population reference intervals detect change in one person well',
      'Compare with the person’s earlier results, not the reference interval',
      'Single results are more informative than serial ones for creatinine',
      'Day-to-day variation is so large that creatinine trends are meaningless',
    ],
    answer: 1,
    explanation: 'When individuals vary much less than the population does, each person occupies a narrow band of the reference interval, so a real change can stay “normal”. Serial comparison (RCV) beats the population limits.',
    sources: ['harris1974', 'fraser1989'],
  },
  {
    id: 'var-rtm',
    lesson: 'variation',
    kind: 'mcq',
    prompt: 'A very high fasting triglyceride is repeated a week later without any intervention and is lower. The most likely explanation?',
    options: [
      'The first sample was mislabelled and belongs to another patient',
      'Regression to the mean, amplified by large biological variation',
      'The patient changed their diet after hearing the first result',
      'The laboratory recalibrated the analyser between the two samples',
    ],
    answer: 1,
    explanation: 'Triglycerides have a CVI of about 20%. Selecting people because of an extreme value guarantees apparent improvement on repeat testing — a trap in both clinical care and uncontrolled studies.',
    sources: ['ricos2014'],
  },

  // ── Lesson 9: pre-analytic ────────────────────────────────────────────
  {
    id: 'pre-edta',
    lesson: 'preanalytic',
    kind: 'mcq',
    prompt: 'Potassium 7.8 mmol/L, calcium 1.2 mmol/L (very low), low ALP, normal ECG, no symptoms. The blood count tube was filled before the chemistry tube. Most likely cause?',
    options: [
      'True hyperkalaemia with hypocalcaemia',
      'K₂-EDTA contamination of the chemistry sample',
      'Haemolysis during a difficult draw',
      'Tumour lysis syndrome with hypocalcaemia',
    ],
    answer: 1,
    explanation: 'EDTA is a potassium salt and chelates calcium, magnesium and the zinc ALP needs. Redraw in the correct order of draw before treating.',
    sources: ['cornes2008'],
  },
  {
    id: 'pre-biotin',
    lesson: 'preanalytic',
    kind: 'mcq',
    prompt: 'A well patient taking 10 mg/day biotin for hair growth has a TSH of 0.05 mIU/L and a high free T4. What next?',
    options: [
      'Start methimazole for overt hyperthyroidism',
      'Order a radioactive iodine uptake scan to find the cause',
      'Suspect biotin interference: stop it and repeat the tests',
      'Repeat thyroid tests in 6 months, since the patient is well',
    ],
    answer: 2,
    explanation:
      'In biotin–streptavidin immunoassays, excess biotin falsely lowers “sandwich” results (TSH) and falsely raises “competitive” results (free T4, T3) — mimicking hyperthyroidism. Stop biotin and repeat after a washout, or use an assay that does not rely on biotin–streptavidin.',
    sources: ['li2020'],
  },
  {
    id: 'pre-proportion',
    lesson: 'preanalytic',
    kind: 'mcq',
    prompt: 'In a study of errors in a hospital stat laboratory, where did most errors arise?',
    options: ['In the analytical phase (about 60%)', 'In the pre-analytical phase (about 62%)', 'In the post-analytical phase (about 60%)', 'Evenly across all three'],
    answer: 1,
    explanation: 'Pre-analytical 61.9%, analytical 15%, post-analytical 23.1% — collection, labelling and handling are the weak points.',
    sources: ['carraro2007'],
  },
  {
    id: 'pre-pseudona',
    lesson: 'preanalytic',
    kind: 'mcq',
    prompt: 'Sodium is 126 mmol/L on the main chemistry analyser in a patient with triglycerides of 60 mmol/L; a blood-gas sodium is 139 mmol/L. Explanation?',
    options: [
      'SIADH: check urine osmolality and urine sodium next',
      'Pseudohyponatraemia from lipid, with an indirect ISE method',
      'Translocational hyponatraemia caused by hyperglycaemia',
      'An analyser fault: repeat on the same instrument',
    ],
    answer: 1,
    explanation: 'Indirect ion-selective electrodes dilute the sample before measuring, so excess lipid or protein — which displaces plasma water — lowers the result. Direct ISE, as on blood-gas analysers, is unaffected. Check with a direct ISE before treating hyponatraemia in severe hyperlipidaemia or paraproteinaemia.',
    sources: ['fortgens2011'],
  },
  {
    id: 'pre-hook',
    lesson: 'preanalytic',
    kind: 'mcq',
    prompt: 'A man with a 4-cm pituitary macroadenoma has a prolactin of 45 µg/L. What should you ask the laboratory?',
    options: [
      'Nothing: this level excludes a prolactinoma',
      'Repeat prolactin on a diluted sample (hook effect)',
      'Measure macroprolactin to explain the raised level',
      'Repeat prolactin in 3 months to confirm stability',
    ],
    answer: 1,
    explanation: 'Very high concentrations can saturate both antibodies in a one-step sandwich assay, so a huge prolactin reads only modestly raised (high-dose hook effect). Dilution reveals the true level.',
    sources: ['stjean1996'],
  },
  {
    id: 'pre-heterophile',
    lesson: 'preanalytic',
    kind: 'mcq',
    prompt: 'A woman has a persistently low-positive serum hCG, a negative urine hCG and no pregnancy on imaging. Most likely explanation?',
    options: [
      'An ectopic pregnancy not yet visible on imaging',
      'Heterophile antibody interference in the serum assay',
      'An early miscarriage with slowly falling hCG',
      'A laboratory mix-up with another patient’s sample',
    ],
    answer: 1,
    explanation: 'Heterophile antibodies bridge the capture and detection antibodies. They are large IgG molecules that are not filtered into urine, so urine hCG is negative. Confirm with blocking reagents, dilution or another platform.',
    sources: ['bolstad2013'],
  },

  // ── Lesson 10: value ──────────────────────────────────────────────────
  {
    id: 'val-zhi',
    lesson: 'value',
    kind: 'mcq',
    prompt: 'A 15-year meta-analysis of audits of inappropriate laboratory testing found…',
    options: [
      'Overuse (~45%) was more common than underuse (~21%)',
      'Underuse (~45%) was more common than overuse (~21%)',
      'Both were rare (<5%)',
      'Only overuse was measured',
    ],
    answer: 1,
    explanation: 'Mean overuse 20.6% versus underuse 44.8%. Stewardship means the right test, not merely fewer tests — missed diagnoses cause an estimated 795,000 serious harms a year in the US.',
    sources: ['zhi2013', 'newmantoker2024'],
  },
  {
    id: 'val-cascades',
    lesson: 'value',
    kind: 'mcq',
    prompt: 'In a national survey of US internists, what proportion reported experiencing cascades of care after incidental findings?',
    options: ['About 25%', 'About 50%', 'About 75%', 'About 99%'],
    ordered: true,
    answer: 3,
    explanation: '99.4% had experienced cascades; 86.7% saw patient harm (psychological, treatment burden, financial, physical) and 69.1% reported wasted time.',
    sources: ['ganguli2019'],
  },
  {
    id: 'val-lowvalue',
    lesson: 'value',
    kind: 'mcq',
    prompt: 'Which of these is a low-value test according to randomised evidence?',
    options: [
      'Routine preoperative blood tests before cataract surgery',
      'HbA1c in a patient with polyuria and weight loss',
      'Blood cultures before antibiotics in septic shock',
      'High-sensitivity troponin in acute chest pain',
    ],
    answer: 0,
    explanation: 'In a randomised trial of 19,557 cataract operations, routine preoperative testing did not reduce intra- or postoperative complications (31.3 events per 1,000 operations in both groups); Medicare data later showed it remained common.',
    sources: ['schein2000', 'chen2015'],
  },
  {
    id: 'val-anemia',
    lesson: 'value',
    kind: 'mcq',
    prompt: 'In patients admitted with myocardial infarction, each additional 50 mL of blood drawn for testing was associated with…',
    options: [
      'No measurable change in anaemia once bleeding was excluded',
      'About an 18% higher risk of moderate-to-severe anaemia',
      'A doubling of in-hospital mortality, independent of anaemia',
      'Fewer readmissions, because problems were detected earlier',
    ],
    answer: 1,
    explanation: 'Relative risk 1.18 per 50 mL (1.15 after adjustment); hospital-acquired anaemia affected 20% of patients. Daily “routine” panels add up.',
    sources: ['salisbury2011'],
  },
  {
    id: 'val-question',
    lesson: 'value',
    kind: 'mcq',
    prompt: 'Which question best screens an order before you place it?',
    options: [
      'Is this test available today, or can it wait?',
      'What will I do differently if it is positive — or negative?',
      'Did the previous team order it, and should I repeat it?',
      'Is it covered by the patient’s insurance plan?',
    ],
    answer: 1,
    explanation: 'If both answers are “nothing”, the test cannot change management — and a false positive can only start a cascade.',
  },

  // ── Lesson 11: pathways ───────────────────────────────────────────────
  {
    id: 'pw-troponin',
    lesson: 'pathways',
    kind: 'mcq',
    prompt: 'An ED patient has had chest pain for 5 hours, a non-ischaemic ECG, and an hs-cTnT below the limit of detection (<5 ng/L) on arrival. What does the evidence support?',
    options: [
      'Rule out MI on this single result, as pain began over 3 h ago',
      'Repeat troponin at 6 hours before deciding on discharge',
      'Arrange a stress test before discharge to exclude ischaemia',
      'Admit for telemetry and serial troponin measurements',
    ],
    answer: 0,
    explanation:
      'A single hs-cTnT below the limit of detection with a non-ischaemic ECG had 98.7% sensitivity for MI in a meta-analysis of 9,241 patients; ESC 0/1-h algorithms accept it when chest pain began >3 h earlier. Early presenters need the 1–2 h (or 3 h) repeat.',
    sources: ['pickering2017', 'byrne2023', 'gulati2021'],
  },
  {
    id: 'pw-perc-ocp',
    lesson: 'pathways',
    kind: 'mcq',
    prompt: 'A 35-year-old with pleuritic pain has a low clinical gestalt (<15%) for PE, normal vitals and no other risk factors, but takes a combined oral contraceptive. Next step?',
    options: [
      'PE is excluded by PERC, so no further testing is needed',
      'PERC cannot exclude PE (estrogen use): order a D-dimer',
      'CT pulmonary angiography, because estrogen makes PE likely',
      'Leg ultrasound first, because estrogen raises DVT risk',
    ],
    answer: 1,
    explanation: 'All eight PERC criteria must be absent, and estrogen use is one of them. A negative D-dimer at the appropriate threshold then excludes PE without imaging.',
    sources: ['kline2004', 'creager2026'],
  },
  {
    id: 'pw-years',
    lesson: 'pathways',
    kind: 'mcq',
    prompt: 'Using YEARS, if none of the three items is present (clinical signs of DVT, haemoptysis, PE the most likely diagnosis), which D-dimer level excludes PE?',
    options: ['<250 ng/mL FEU', '<500 ng/mL FEU', '<1,000 ng/mL FEU', 'Age × 10 ng/mL FEU'],
    ordered: true,
    answer: 2,
    explanation: 'No YEARS items → <1,000; one or more items → <500. In the YEARS study this avoided CT in 48% of patients versus 34% with the standard algorithm, with a 3-month VTE rate of 0.61%.',
    sources: ['vanderhulle2017'],
  },
  {
    id: 'pw-ageadj',
    lesson: 'pathways',
    kind: 'mcq',
    prompt: 'What is the age-adjusted D-dimer cut-off for a 72-year-old (FEU assay)?',
    options: ['500 ng/mL', '720 ng/mL', '1,000 ng/mL', '1,440 ng/mL'],
    ordered: true,
    answer: 1,
    explanation: 'Age × 10 ng/mL (µg/L) for patients over 50. In ADJUST-PE, this raised the proportion of patients ≥75 years in whom PE could be excluded from 6.4% to 29.7%, with a 3-month failure rate of 0.3%.',
    sources: ['righini2014'],
  },
  {
    id: 'pw-pct',
    lesson: 'pathways',
    kind: 'mcq',
    prompt: 'According to the Surviving Sepsis Campaign 2026 guideline, procalcitonin is most useful for…',
    options: [
      'Deciding whether to start antimicrobials in suspected sepsis',
      'Deciding when to stop antimicrobials, with clinical evaluation',
      'Screening ward patients to detect sepsis earlier',
      'Distinguishing fungal from bacterial infection',
    ],
    answer: 1,
    explanation:
      'The guideline suggests clinical evaluation alone (not PCT) to decide on starting, and PCT plus clinical evaluation to decide on discontinuing. It also states that sepsis should not be ruled in or out by any single biomarker.',
    sources: ['prescott2026'],
  },
  {
    id: 'pw-cdiff',
    lesson: 'pathways',
    kind: 'mcq',
    prompt: 'When should you send a C. difficile test?',
    options: [
      'For any loose or watery stool in a hospitalised patient',
      'New, unexplained ≥3 unformed stools in 24 h, no laxatives for 48 h',
      'After treatment, as a test of cure before discharge',
      'For every patient on broad-spectrum antibiotics, as screening',
    ],
    answer: 1,
    explanation: 'Test only new, unexplained diarrhoea (≥3 unformed stools in 24 hours) without laxatives in the previous 48 hours. Molecular tests detect colonisation. In one cohort, PCR-positive but toxin-negative patients had outcomes like PCR-negative patients and no CDI-related complications.',
    sources: ['mcdonald2018', 'polage2015'],
  },
  {
    id: 'pw-asb',
    lesson: 'pathways',
    kind: 'mcq',
    prompt: 'An 84-year-old nursing-home resident has new confusion, no fever, no urinary or systemic signs, and a positive urinalysis. IDSA (2019) advises…',
    options: [
      'Treat for UTI, since confusion is how UTI presents in older adults',
      'Send a urine culture and treat if it grows a pathogen',
      'Look for other causes and observe; don’t treat the bacteriuria',
      'Start prophylactic antibiotics to prevent recurrence',
    ],
    answer: 2,
    explanation: 'Bacteriuria is common in older adults in long-term care and is usually asymptomatic. Treat when there are local genitourinary symptoms or systemic signs such as fever or haemodynamic instability.',
    sources: ['nicolle2019'],
  },
  {
    id: 'pw-tsh',
    lesson: 'pathways',
    kind: 'mcq',
    prompt: 'What is the best first test for suspected primary thyroid dysfunction in an outpatient?',
    options: [
      'Free T3, the active hormone',
      'A full thyroid panel with antibodies',
      'TSH, adding free T4 if TSH is abnormal',
      'Reverse T3, to detect conversion problems',
    ],
    answer: 2,
    explanation:
      'TSH is the most sensitive single test for primary hypo- and hyperthyroidism. It is unreliable in pituitary disease, recent treatment of hyperthyroidism and severe non-thyroidal illness — and says nothing about nodules.',
    sources: ['garber2012'],
  },

  // ── Lesson 12: decision support ───────────────────────────────────────
  {
    id: 'cds-ppv',
    lesson: 'decision-support',
    kind: 'numeric',
    prompt: 'A sepsis alert has sensitivity 33% and specificity 83% in a population where 7% of hospitalisations involve sepsis. What is its PPV?',
    answer: 12.7,
    tolerance: 1.5,
    unit: '%',
    compute: () => pc(ppv(0.07, 0.33, 0.83)),
    explanation: 'True alerts 0.07 × 0.33 = 0.023; false alerts 0.93 × 0.17 = 0.158. PPV ≈ 13% — about 8 alerts to evaluate per true case (the external validation measured 12%).',
    sources: ['wong2021'],
  },
  {
    id: 'cds-v2',
    lesson: 'decision-support',
    kind: 'mcq',
    prompt: 'The updated sepsis model (2026 multicentre validation) reached encounter-level AUROCs of 0.82–0.92, yet PPV stayed 0.13–0.26. Why?',
    options: [
      'The model was poorly calibrated at every site',
      'Sepsis was uncommon (3.3%), so false alerts outnumbered true ones',
      'Clinicians ignored the alerts, which lowered the measured PPV',
      'AUROC was inflated by evaluating the model on its training data',
    ],
    answer: 1,
    explanation: 'PPV depends on prevalence. At low base rates, alerts need very high specificity to be useful, and alert burden must be planned for.',
    sources: ['wong2026'],
  },
  {
    id: 'cds-override',
    lesson: 'decision-support',
    kind: 'mcq',
    prompt: 'A systematic review of drug-safety alerts in computerised order entry found that clinicians overrode…',
    options: ['About 5% of alerts', 'About 20% of alerts', '49–96% of alerts', 'None of the alerts'],
    ordered: true,
    answer: 2,
    explanation: 'Most alerts were low value, so clinicians learned to dismiss them — including the important ones (alert fatigue).',
    sources: ['vandersijs2006'],
  },
  {
    id: 'cds-calibration',
    lesson: 'decision-support',
    kind: 'mcq',
    prompt: 'A model predicts a 30% risk for a group of patients in whom 10% actually have the event. This is a failure of…',
    options: ['Discrimination', 'Calibration', 'Sensitivity', 'Prevalence'],
    answer: 1,
    explanation: 'Discrimination is ranking (AUC); calibration is whether predicted risks match observed risks. A model can rank well and still mislead every individual decision.',
    sources: ['vancalster2019'],
  },
  {
    id: 'cds-rights',
    lesson: 'decision-support',
    kind: 'mcq',
    prompt: 'Which of these is NOT one of the “five rights” of clinical decision support?',
    options: ['The right information', 'The right person', 'The right time in the workflow', 'The right reimbursement code'],
    answer: 3,
    explanation: 'The five rights are the right information, to the right person, in the right format, through the right channel, at the right time in the workflow.',
    sources: ['osheroff2012'],
  },
];

export const questionById = (id: string) => questions.find((q) => q.id === id);
export const questionsForLesson = (lessonId: string) => questions.filter((q) => q.lesson === lessonId);
