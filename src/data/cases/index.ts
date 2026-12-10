import { lrNegative, postTestProb } from '@/lib/math/probability';
import type { ClinicalCase } from './types';

// D-dimer (ELISA) LR− from Stein 2004; used for the PE case meter.
const DDIMER_LR_NEG = lrNegative(0.95, 0.385);

const chestPain: ClinicalCase = {
  id: 'chest-pain',
  title: 'Chest pressure, two hours',
  setting: 'Emergency department',
  summary: 'Use a high-sensitivity troponin pathway correctly — and stop testing once MI is ruled out.',
  minutes: 6,
  lessons: ['roc', 'pathways'],
  start: 'arrival',
  sources: ['gulati2021', 'byrne2023', 'pickering2017', 'mahler2015', 'rao2025'],
  nodes: {
    arrival: {
      title: 'Arrival',
      narrative: [
        'A 54-year-old man has had central chest pressure for 2 hours. It started at rest and radiated to his left arm. He has hypertension and smokes. He is now pain-free.',
        'The ECG shows sinus rhythm without ischaemic changes.',
      ],
      data: [
        { label: 'BP', value: '148/86 mmHg' },
        { label: 'Heart rate', value: '82/min' },
        { label: 'SpO₂', value: '98%' },
      ],
      question: 'What do you do first?',
      options: [
        {
          label: 'Send hs-troponin now and follow a validated 0/1-h or 0/2-h pathway',
          verdict: 'best',
          feedback: 'Guidelines recommend hs-cTn as soon as possible in acute chest pain, inside a structured pathway: ESC 0/1 h or 0/2 h, or HEART with troponin at 0 and 3 hours.',
          next: 'zero',
        },
        {
          label: 'Calculate a HEART score and discharge him if it is ≤3, without troponin',
          verdict: 'harmful',
          feedback: 'The T in HEART is troponin, and the HEART Pathway used troponins at 0 and 3 hours. A score without troponin cannot rule out MI. Your senior sends a troponin.',
          next: 'zero',
        },
        {
          label: 'Book CT coronary angiography before sending any troponin',
          verdict: 'low-value',
          feedback: 'Biomarker-based risk stratification comes first; most patients are ruled out with troponin alone and need no urgent imaging. Troponin is sent.',
          next: 'zero',
        },
      ],
    },
    zero: {
      title: '0-hour troponin',
      narrative: [
        'The laboratory uses the Elecsys hs-cTnT assay (99th percentile 14 ng/L). Symptoms began 2 hours ago.',
        'ESC 0/1-h algorithm for this assay: rule out if the 0-h value is <5 ng/L (with chest pain >3 h earlier) or <12 ng/L with a 1-h change <3; rule in if the 0-h value is ≥52 or the 1-h change ≥5. Everyone else is “observe”.',
      ],
      data: [{ label: 'hs-cTnT, 0 h', value: '7 ng/L' }],
      question: 'How do you interpret this result?',
      options: [
        {
          label: 'Below the 99th percentile, so MI is excluded: discharge him',
          verdict: 'harmful',
          feedback: '“Below the 99th percentile” is not a rule-out: in an early presenter troponin may still be rising. The pathway needs a second sample.',
          next: 'one',
        },
        {
          label: 'Not yet ruled in or out: repeat at 1 hour and check the change',
          verdict: 'best',
          feedback: 'The value is not “very low” (<5) and symptoms began <3 h ago, so a single sample cannot rule out MI.',
          next: 'one',
        },
        {
          label: 'Admit him and repeat troponin every 6 hours to be safe',
          verdict: 'low-value',
          feedback: 'Older 6-hour protocols delay decisions. Validated 0/1-h and 0/2-h algorithms are recommended instead. A 1-hour sample is drawn.',
          next: 'one',
        },
      ],
    },
    one: {
      title: '1-hour troponin',
      narrative: ['The repeat sample is back.'],
      data: [
        { label: 'hs-cTnT, 0 h', value: '7 ng/L' },
        { label: 'hs-cTnT, 1 h', value: '8 ng/L' },
        { label: 'Change', value: '+1 ng/L' },
      ],
      question: 'What does the pathway say?',
      options: [
        { label: 'MI ruled out: 0-h value <12 ng/L and 1-h change <3 ng/L', verdict: 'best', feedback: 'This meets the ESC 0/1-h rule-out criteria for hs-cTnT.', next: 'dispo' },
        { label: '“Observe” zone: repeat again at 3 hours', verdict: 'low-value', feedback: 'He meets the rule-out criteria; more sampling adds time, not safety.', next: 'dispo' },
        { label: 'Rule-in: start antiplatelet therapy and refer for angiography', verdict: 'harmful', feedback: 'A 1 ng/L change is within assay noise and well under the rule-in change of ≥5 ng/L.', next: 'dispo' },
      ],
    },
    dispo: {
      title: 'Disposition',
      narrative: ['MI is ruled out. He is pain-free with a normal ECG. A colleague suggests an exercise stress test “to be safe” before discharge.'],
      question: 'What is the best plan?',
      options: [
        {
          label: 'Discharge with follow-up; address smoking and blood pressure',
          verdict: 'best',
          feedback: 'The 2021 AHA/ACC guideline supports discharge without admission or urgent cardiac testing for low-risk patients after rule-out.',
          next: 'end',
        },
        {
          label: 'Arrange an exercise stress test before he goes home',
          verdict: 'low-value',
          feedback: 'In low-risk patients a pre-discharge stress test adds delay and false positives that start cascades; it is not recommended routinely.',
          next: 'end',
        },
        { label: 'Admit overnight for telemetry and a morning review', verdict: 'low-value', feedback: 'Low-risk patients do not benefit from admission after a validated rule-out.', next: 'end' },
      ],
    },
    end: {
      title: 'Debrief',
      narrative: ['He was discharged and followed up in clinic.'],
      teaching: [
        'Measure hs-cTn as soon as possible and use a validated pathway (0/1 h, 0/2 h, or HEART with 0 and 3 h).',
        'A single hs-cTnT below the limit of detection rules out MI only when symptoms began more than 3 hours earlier (98.7% sensitivity in 9,241 patients).',
        '“Below the 99th percentile” is not the same as “ruled out” — the change between samples matters.',
        'After rule-out, low-risk patients can go home without urgent stress testing or imaging.',
        'Describe chest pain as cardiac, possibly cardiac or noncardiac; the 2021 guideline discourages the term “atypical”.',
      ],
    },
  },
};

const pe: ClinicalCase = {
  id: 'pe',
  title: 'Pleuritic pain on the pill',
  setting: 'Emergency department',
  summary: 'Estimate pre-test probability, apply PERC and YEARS correctly, and avoid imaging below the testing threshold.',
  minutes: 6,
  lessons: ['thresholds', 'pathways'],
  meter: {
    label: 'Probability of pulmonary embolism',
    thresholds: [
      { p: 0.018, label: 'Testing threshold ≈1.8%' },
      { p: 0.15, label: 'PERC ceiling 15%' },
    ],
  },
  start: 'arrival',
  sources: ['creager2026', 'kline2004', 'freund2018', 'vanderhulle2017', 'stein2004', 'righini2014', 'lessler2010', 'macmahon2017', 'morgan2021'],
  nodes: {
    arrival: {
      title: 'Arrival',
      narrative: [
        'A 34-year-old woman has had left-sided pleuritic chest pain for a day, after a week of cough and coryza. She has no haemoptysis, leg swelling, recent surgery or previous VTE. She takes a combined oral contraceptive. Her chest radiograph is normal.',
      ],
      data: [
        { label: 'Heart rate', value: '88/min' },
        { label: 'SpO₂', value: '99%' },
        { label: 'Resp. rate', value: '16/min' },
        { label: 'Temperature', value: '37.6 °C' },
      ],
      probability: { now: 0.05, note: 'Clinical gestalt: an alternative diagnosis (viral pleurisy) is more likely than PE.' },
      question: 'What is your pre-test probability of PE?',
      options: [
        { label: 'Low (<15%): PE is possible, but viral pleurisy is more likely', verdict: 'best', feedback: 'A structured gestalt estimate decides which rule-out tools are valid.', next: 'perc' },
        {
          label: 'High (>50%): go straight to CT pulmonary angiography',
          verdict: 'low-value',
          feedback: 'Nothing here makes PE the most likely diagnosis. Overestimating pre-test probability is the commonest error and leads straight to unnecessary imaging.',
          next: 'perc',
        },
        { label: 'Negligible (<1%): PE does not need to be considered', verdict: 'harmful', feedback: 'Pleuritic pain in a woman taking estrogen warrants a structured rule-out.', next: 'perc' },
      ],
    },
    perc: {
      title: 'PERC',
      narrative: ['You apply the Pulmonary Embolism Rule-out Criteria. PERC can exclude PE only if every criterion is absent.'],
      data: [
        { label: 'Age ≥ 50', value: 'No', flag: 'negative' },
        { label: 'Heart rate ≥ 100', value: 'No', flag: 'negative' },
        { label: 'SaO₂ < 95%', value: 'No', flag: 'negative' },
        { label: 'Unilateral leg swelling', value: 'No', flag: 'negative' },
        { label: 'Haemoptysis', value: 'No', flag: 'negative' },
        { label: 'Surgery / trauma ≤ 4 weeks', value: 'No', flag: 'negative' },
        { label: 'Prior PE or DVT', value: 'No', flag: 'negative' },
        { label: 'Hormone use', value: 'Yes', flag: 'positive' },
      ],
      probability: { now: 0.05, note: 'Unchanged: PERC is not satisfied, so it cannot lower the estimate.' },
      question: 'What does PERC tell you?',
      options: [
        { label: 'PERC negative: PE is excluded and no testing is needed', verdict: 'harmful', feedback: 'Estrogen use is one of the eight criteria, so PERC is not satisfied.', next: 'dimer' },
        { label: 'PERC not satisfied: order a D-dimer', verdict: 'best', feedback: 'At low (or intermediate) probability, a D-dimer is the next step.', next: 'dimer' },
        {
          label: 'PERC not satisfied: go to CT pulmonary angiography',
          verdict: 'low-value',
          feedback: 'A failed PERC does not mean high probability; it only means PERC cannot exclude PE. A D-dimer is drawn.',
          next: 'dimer',
        },
      ],
    },
    dimer: {
      title: 'D-dimer',
      narrative: [
        'No YEARS items are present (no signs of DVT, no haemoptysis, PE not the most likely diagnosis), so the YEARS threshold is 1,000 ng/mL FEU. The result is also below the conventional 500 ng/mL.',
      ],
      data: [{ label: 'D-dimer', value: '430 ng/mL FEU', flag: 'negative' }],
      probability: {
        before: 0.05,
        now: postTestProb(0.05, DDIMER_LR_NEG),
        note: 'Negative D-dimer (LR− ≈ 0.13) moves 5% to under 1% — below the testing threshold.',
      },
      question: 'What next?',
      options: [
        {
          label: 'PE excluded: treat the pleurisy and give clear return advice',
          verdict: 'best',
          feedback: 'Below the testing threshold, the harms of imaging outweigh its benefit.',
          next: 'end',
        },
        { label: 'CT pulmonary angiography anyway, as D-dimers can mislead', verdict: 'low-value', feedback: 'At <1% probability, CTPA adds radiation, contrast, false positives and incidental findings.', next: 'ctpa' },
        { label: 'Bilateral leg ultrasound to look for a DVT', verdict: 'low-value', feedback: 'No signs of DVT and PE already excluded: very low yield.', next: 'end' },
      ],
    },
    ctpa: {
      title: 'The scan',
      narrative: ['CT pulmonary angiography shows no PE. The report adds: “Incidental 4-mm solid nodule, right lower lobe.” She is now anxious about cancer.'],
      question: 'What do you advise about the nodule?',
      options: [
        {
          label: 'No routine follow-up: it is <6 mm and she is low risk',
          verdict: 'best',
          feedback: 'Correct: Fleischner 2017 advises no routine follow-up for a solid nodule <6 mm in a low-risk patient. But the cascade has already cost a scan, radiation and worry — the price of testing below the threshold.',
          next: 'end',
        },
        { label: 'Repeat CT in 3 months to make sure the nodule is stable', verdict: 'low-value', feedback: 'Fleischner 2017 does not recommend routine follow-up for solid nodules <6 mm in low-risk patients.', next: 'end' },
      ],
    },
    end: {
      title: 'Debrief',
      narrative: ['She improved with anti-inflammatory analgesia over the following week.'],
      teaching: [
        'Estimate pre-test probability first: it decides which tools are valid.',
        'PERC excludes PE only when gestalt is low (<15%) and all eight criteria are absent. In PROPER this approach was safe and cut CT use from 23% to 13%.',
        'At low or intermediate probability, a D-dimer below the YEARS or age-adjusted threshold excludes PE without imaging.',
        'High probability (>50%) skips the D-dimer and goes straight to imaging.',
        'Imaging below the testing threshold (estimated 1.4–1.8% in decision analyses) mostly adds harm — including incidental findings that start new cascades.',
      ],
    },
  },
};

const asb: ClinicalCase = {
  id: 'asb',
  title: 'Confusion and a positive urine dipstick',
  setting: 'Long-term care',
  summary: 'Separate asymptomatic bacteriuria from infection and find the real cause of delirium.',
  minutes: 5,
  lessons: ['pathways', 'value'],
  start: 'arrival',
  sources: ['nicolle2019', 'beers2023'],
  nodes: {
    arrival: {
      title: 'The call',
      narrative: [
        'An 84-year-old nursing-home resident has been more confused for 2 days. Staff dipped her urine because it “looks cloudy and smells”.',
        'She has no dysuria, frequency, flank pain or suprapubic tenderness, and no catheter.',
      ],
      data: [
        { label: 'Temperature', value: '37.2 °C' },
        { label: 'BP', value: '132/74 mmHg' },
        { label: 'Heart rate', value: '84/min' },
        { label: 'Leukocyte esterase', value: '2+', flag: 'positive' },
        { label: 'Nitrite', value: 'Positive', flag: 'positive' },
      ],
      question: 'What next?',
      options: [
        {
          label: 'Start an antibiotic for a urinary tract infection',
          verdict: 'harmful',
          feedback: 'Bacteriuria with pyuria is common and usually asymptomatic in long-term care. Antibiotics here cause C. difficile, adverse drug events and resistance without treating the delirium.',
          next: 'abx',
        },
        {
          label: 'Send a urine culture and treat if it grows bacteria',
          verdict: 'low-value',
          feedback: 'The culture will very likely grow something — and still won’t show that bacteria cause the confusion.',
          next: 'abx',
        },
        {
          label: 'Look for other causes of delirium; no antibiotics',
          verdict: 'best',
          feedback: 'IDSA 2019 advises this for older adults with delirium and bacteriuria but no local or systemic signs of infection.',
          next: 'search',
        },
      ],
    },
    abx: {
      title: 'Two days later',
      narrative: [
        'She received an antibiotic. Two days later her confusion is unchanged and she has developed loose stools.',
        'A pharmacist reviewing her chart notices that oxybutynin was started 5 days ago for urge incontinence.',
      ],
      question: 'What now?',
      options: [
        { label: 'Stop oxybutynin and the antibiotic, then reassess', verdict: 'best', feedback: 'Strongly anticholinergic drugs are on the Beers list of medications to avoid in older adults, especially with delirium.', next: 'end' },
        { label: 'Switch to a broader-spectrum antibiotic for resistance', verdict: 'harmful', feedback: 'There is no infection to treat; escalating compounds the harm.', next: 'end' },
      ],
    },
    search: {
      title: 'The search',
      narrative: ['Medication review: oxybutynin was started 5 days ago for urge incontinence. Bladder scan: 90 mL after voiding. No new focal neurology, no falls.'],
      data: [
        { label: 'Sodium', value: '138 mmol/L' },
        { label: 'Glucose', value: '6.1 mmol/L' },
      ],
      question: 'Most likely cause and plan?',
      options: [
        { label: 'Anticholinergic delirium: stop oxybutynin and monitor', verdict: 'best', feedback: 'Her confusion settled over 3 days after stopping the drug.', next: 'end' },
        { label: 'A urinary infection is still most likely: treat it', verdict: 'low-value', feedback: 'There are no urinary or systemic signs, and a far more likely cause has been found.', next: 'end' },
        { label: 'Non-contrast CT head to look for a bleed or stroke', verdict: 'low-value', feedback: 'Without focal signs, head trauma or anticoagulation, yield is very low.', next: 'end' },
      ],
    },
    end: {
      title: 'Debrief',
      narrative: [],
      teaching: [
        'Don’t test urine because it is cloudy or smells — that is not a symptom of infection.',
        'Pyuria plus bacteriuria without urinary or systemic signs is asymptomatic bacteriuria; screen and treat only in pregnancy and before urological procedures that breach the mucosa.',
        'In older adults with delirium and bacteriuria but no local or systemic signs, assess other causes and observe (IDSA 2019).',
        'Treat — and culture — when there are genitourinary symptoms, fever, rigors or haemodynamic instability.',
        'Review medications: strongly anticholinergic drugs are a common, reversible cause of delirium.',
      ],
    },
  },
};

const thyroid: ClinicalCase = {
  id: 'thyroid',
  title: 'Tired, with a “hyperthyroid” result',
  setting: 'Primary care',
  summary: 'Order the one test that answers the question — and recognise an assay interference.',
  minutes: 5,
  lessons: ['preanalytic', 'pathways'],
  start: 'visit',
  sources: ['garber2012', 'li2020', 'bekkering2019'],
  nodes: {
    visit: {
      title: 'The visit',
      narrative: [
        'A 46-year-old woman has felt tired for 3 months and asks for “a full thyroid panel”. Pulse 72/min and regular, no tremor, no goitre, weight stable.',
        'She takes a hair-and-nail supplement.',
      ],
      question: 'Which thyroid test do you order?',
      options: [
        { label: 'TSH, with reflex free T4 if TSH is abnormal', verdict: 'best', feedback: 'TSH is the most sensitive single test for primary thyroid dysfunction.', next: 'first' },
        {
          label: 'The full panel she asked for, including T3 and antibodies',
          verdict: 'low-value',
          feedback: 'T3, reverse T3 and antibodies won’t change management here, and each extra test adds a chance of a borderline result to chase. TSH with reflex is sent.',
          next: 'first',
        },
        { label: 'Thyroid ultrasound to look at the gland', verdict: 'low-value', feedback: 'Ultrasound does not assess function and often finds incidental nodules. TSH with reflex is sent instead.', next: 'first' },
      ],
    },
    first: {
      title: 'The result',
      narrative: ['She feels well apart from tiredness: no palpitations, tremor or eye symptoms.'],
      data: [
        { label: 'TSH', value: '0.03 mIU/L (0.4–4.0)', flag: 'low' },
        { label: 'Free T4', value: '3.4 ng/dL (0.8–1.8)', flag: 'high' },
      ],
      question: 'Next step?',
      options: [
        { label: 'Start methimazole for presumed Graves’ disease', verdict: 'harmful', feedback: 'The results don’t fit the clinical picture. Treating an artefact exposes her to antithyroid drug risks.', next: 'second' },
        { label: 'Order a radioactive iodine uptake scan to find the cause', verdict: 'low-value', feedback: 'Investigating “hyperthyroidism” before checking the result itself is a cascade.', next: 'second' },
        {
          label: 'Ask about her hair-and-nail supplement before acting',
          verdict: 'best',
          feedback: 'It contains 10 mg/day of biotin, which falsely lowers TSH (sandwich assay) and falsely raises free T4 (competitive assay) on biotin–streptavidin platforms. Stop it and repeat after a washout, or use a non-biotin assay.',
          next: 'second',
        },
      ],
    },
    second: {
      title: 'Repeat',
      narrative: ['After stopping the supplement for several days, the tests are repeated.'],
      data: [
        { label: 'TSH', value: '2.1 mIU/L' },
        { label: 'Free T4', value: '1.2 ng/dL' },
      ],
      question: 'Interpretation?',
      options: [
        { label: 'Biotin interference: she is euthyroid; look for other causes', verdict: 'best', feedback: 'The pattern resolved completely once biotin was stopped.', next: 'end' },
        { label: 'Thyroiditis that is resolving: repeat TSH every month', verdict: 'low-value', feedback: 'Normal results after removing the interferent point to an artefact, not disease.', next: 'end' },
      ],
    },
    end: {
      title: 'Debrief',
      narrative: [],
      teaching: [
        'TSH is the first test for suspected primary thyroid dysfunction; add free T4 when TSH is abnormal.',
        'A result that doesn’t fit the patient is a cue to question the result before treating it.',
        'High-dose biotin causes falsely low TSH and falsely high free T4/T3 on biotin–streptavidin assays — mimicking Graves’ disease. Ask about supplements before immunoassays.',
        'A normal TSH excludes primary hypo- and hyperthyroidism in most outpatients — but not pituitary disease, nodules or cancer.',
        'Most adults with subclinical hypothyroidism (TSH <20 mIU/L) do not benefit from levothyroxine (BMJ Rapid Recommendation 2019).',
      ],
    },
  },
};

const cdiff: ClinicalCase = {
  id: 'c-diff',
  title: 'Loose stools on day four',
  setting: 'Hospital ward',
  summary: 'Know when not to test for C. difficile — and what a positive PCR does and does not mean.',
  minutes: 5,
  lessons: ['pathways', 'value'],
  start: 'day4',
  sources: ['mcdonald2018', 'polage2015'],
  nodes: {
    day4: {
      title: 'Day 4',
      narrative: [
        'A 72-year-old man is recovering from hip-fracture surgery. He has had 3 loose stools in 24 hours. Yesterday he received polyethylene glycol and senna for opioid-induced constipation.',
        'He is afebrile, the abdomen is soft and non-tender, and he feels well.',
      ],
      data: [{ label: 'White cells', value: '8.1 × 10⁹/L' }],
      question: 'What do you do?',
      options: [
        { label: 'Send a C. difficile PCR now, before it spreads', verdict: 'low-value', feedback: 'He has had laxatives in the past 48 hours, so the guideline advises against testing.', next: 'pcr' },
        {
          label: 'Stop the laxatives and reassess in 24–48 hours',
          verdict: 'best',
          feedback: 'Laxatives are the obvious explanation. Test only if unexplained diarrhoea persists.',
          next: 'reassess',
        },
        { label: 'Start empirical oral vancomycin while you wait', verdict: 'harmful', feedback: 'Treating without an indication adds antibiotic exposure and cost. The laxatives are stopped instead.', next: 'reassess' },
      ],
    },
    pcr: {
      title: 'The PCR',
      narrative: ['The PCR is positive; the reflex toxin immunoassay is negative.'],
      data: [
        { label: 'C. difficile PCR', value: 'Positive', flag: 'positive' },
        { label: 'Toxin EIA', value: 'Negative', flag: 'negative' },
      ],
      question: 'How do you interpret this?',
      options: [
        { label: 'C. difficile infection: start oral vancomycin', verdict: 'low-value', feedback: 'PCR detects the organism’s toxin gene, including in colonised patients. With laxatives on board, colonisation is far more likely.', next: 'end' },
        {
          label: 'Probable colonisation: stop the laxatives and observe',
          verdict: 'best',
          feedback: 'In a large cohort, PCR-positive/toxin-negative patients had outcomes similar to PCR-negative patients and no CDI-related complications.',
          next: 'end',
        },
      ],
    },
    reassess: {
      title: 'Day 7',
      narrative: [
        'Off laxatives, his stools formed. But on day 7 he has 5 watery stools in 24 hours, a temperature of 38.4 °C and mild lower abdominal tenderness. No laxatives for 3 days.',
      ],
      data: [{ label: 'White cells', value: '15.2 × 10⁹/L', flag: 'high' }],
      question: 'Now what?',
      options: [
        {
          label: 'Send one stool sample through the multistep algorithm',
          verdict: 'best',
          feedback: 'Now the criteria are met: new, unexplained diarrhoea (≥3 unformed stools in 24 h) without laxatives. A multistep algorithm (e.g. GDH plus toxin, with PCR to arbitrate) improves specificity.',
          next: 'end',
        },
        { label: 'Don’t test: he already tested negative this week', verdict: 'harmful', feedback: 'He was never tested; and a new clinical picture needs a fresh decision.', next: 'end' },
        { label: 'Send three stool samples on consecutive days', verdict: 'low-value', feedback: 'Repeat testing within 7 days of the same episode is discouraged; one appropriate sample is enough.', next: 'end' },
      ],
    },
    end: {
      title: 'Debrief',
      narrative: [],
      teaching: [
        'Test only new, unexplained diarrhoea: ≥3 unformed stools in 24 hours and no laxatives in the previous 48 hours.',
        'PCR detects colonisation as well as infection; multistep algorithms that include a toxin test improve specificity.',
        'Toxin-negative, PCR-positive patients had outcomes similar to PCR-negative patients (Polage 2015).',
        'Don’t repeat testing within 7 days of the same episode, don’t test formed stool and don’t send a test of cure.',
      ],
    },
  },
};

const sepsis: ClinicalCase = {
  id: 'sepsis',
  title: 'Pneumonia that turns to shock',
  setting: 'Hospital ward',
  summary: 'Blood cultures and procalcitonin when they help, antibiotics without delay when it matters, and a planned stop.',
  minutes: 6,
  lessons: ['pathways', 'thresholds'],
  start: 'admit',
  sources: ['metlay2019', 'fabre2020', 'prescott2026'],
  nodes: {
    admit: {
      title: 'Admission',
      narrative: [
        'A 67-year-old woman is admitted with community-acquired pneumonia: cough, right lower-lobe consolidation, alert. No hospital stay or IV antibiotics in the past 90 days, no MRSA or Pseudomonas history.',
      ],
      data: [
        { label: 'Temperature', value: '38.3 °C' },
        { label: 'Resp. rate', value: '20/min' },
        { label: 'BP', value: '128/76 mmHg' },
        { label: 'SpO₂', value: '94% on air' },
      ],
      question: 'Which microbiology and biomarker tests do you order with empirical antibiotics?',
      options: [
        {
          label: 'Blood and sputum cultures, urinary antigens, daily procalcitonin',
          verdict: 'low-value',
          feedback: 'In non-severe CAP without MRSA/Pseudomonas risk factors, ATS/IDSA 2019 advises against routine blood and sputum cultures: bacteraemia is uncommon (low pre-test probability), and contaminants trigger extra tests and antibiotics.',
          next: 'shock',
        },
        {
          label: 'No routine cultures; viral swab if in season; start antibiotics',
          verdict: 'best',
          feedback: 'Testing is matched to pre-test probability and to what would change treatment: test for influenza and SARS-CoV-2 when they are circulating, and start guideline empirical antibiotics.',
          next: 'shock',
        },
        {
          label: 'Wait for procalcitonin before deciding on antibiotics',
          verdict: 'harmful',
          feedback: 'ATS/IDSA recommend starting empirical antibiotics for confirmed CAP regardless of the initial procalcitonin.',
          next: 'shock',
        },
      ],
    },
    shock: {
      title: 'Night two',
      narrative: ['She becomes confused and hypotensive despite a fluid bolus.'],
      data: [
        { label: 'BP', value: '82/48 mmHg (MAP 59)', flag: 'low' },
        { label: 'Heart rate', value: '118/min', flag: 'high' },
        { label: 'Resp. rate', value: '28/min', flag: 'high' },
        { label: 'Lactate', value: '4.6 mmol/L', flag: 'high' },
      ],
      question: 'What now?',
      options: [
        {
          label: 'Blood cultures ×2, then broad-spectrum antimicrobials at once',
          verdict: 'best',
          feedback: 'In septic shock, give antimicrobials immediately (ideally within 1 hour) alongside fluids and vasopressors. Cultures should not delay them, but drawn first they guide de-escalation.',
          next: 'stop',
        },
        { label: 'Send procalcitonin and escalate antibiotics only if it is high', verdict: 'harmful', feedback: 'Delaying antimicrobials in shock is dangerous; the 2026 guideline advises against using PCT to decide on starting.', next: 'stop' },
        {
          label: 'Escalate antibiotics but skip cultures, as she is already on them',
          verdict: 'low-value',
          feedback: 'In shock the pre-test probability of bacteraemia is high and results guide narrowing therapy. Cultures are drawn.',
          next: 'stop',
        },
      ],
    },
    stop: {
      title: 'Day 6',
      narrative: [
        'She is off vasopressors, afebrile and eating. Blood cultures grew penicillin-susceptible Streptococcus pneumoniae and therapy was narrowed.',
      ],
      data: [{ label: 'Procalcitonin', value: '0.9 ng/mL (peak 18; −95%)', flag: 'negative' }],
      question: 'What is your antibiotic plan?',
      options: [
        { label: 'Plan a short course: stop once she stays stable', verdict: 'best', feedback: 'The 2026 guideline suggests PCT plus clinical evaluation to decide on discontinuation, and shorter courses. Her 95% PCT fall supports stopping.', next: 'end' },
        { label: 'Continue until procalcitonin is undetectable', verdict: 'low-value', feedback: 'PCT supports a stop decision; it is not a target to reach zero.', next: 'end' },
        { label: 'Repeat blood cultures daily until discharge', verdict: 'low-value', feedback: 'She has clearly responded; daily cultures add blood loss and contaminant-driven cascades.', next: 'end' },
      ],
    },
    end: {
      title: 'Debrief',
      narrative: [],
      teaching: [
        'Match blood cultures to the pre-test probability of bacteraemia: low in non-severe pneumonia and cellulitis, high in septic shock and endovascular infection.',
        'Don’t wait for procalcitonin to start antibiotics; use it with clinical assessment to decide when to stop.',
        'Septic shock or probable sepsis: antimicrobials immediately, ideally within 1 hour, after cultures. Possible sepsis without shock: rapid, time-limited assessment, with antimicrobials within 3 hours if concern persists (SSC 2026).',
        'Sepsis is a clinical diagnosis: no single biomarker rules it in or out.',
        'Use culture results to de-escalate, and plan the shortest effective course.',
      ],
    },
  },
};

const incidentaloma: ClinicalCase = {
  id: 'incidentaloma',
  title: 'An incidental adrenal nodule',
  setting: 'Outpatient clinic',
  summary: 'Stop a cascade at the first step using the 2023 ESE/ENSAT guideline.',
  minutes: 4,
  lessons: ['value'],
  start: 'ct',
  sources: ['fassnacht2023', 'ganguli2019'],
  nodes: {
    ct: {
      title: 'The report',
      narrative: [
        'A 58-year-old man had CT for renal colic. Incidentally: a 2.2-cm homogeneous left adrenal nodule measuring 6 Hounsfield units on the unenhanced images.',
        'He has no hypertension or cushingoid features.',
      ],
      data: [
        { label: 'BP', value: '132/80 mmHg (no medication)' },
        { label: 'Potassium', value: '4.1 mmol/L' },
      ],
      question: 'What does the imaging tell you?',
      options: [
        {
          label: 'Benign adenoma (≤10 HU): no further imaging',
          verdict: 'best',
          feedback: 'ESE/ENSAT 2023 recommends no further imaging for homogeneous masses ≤10 HU on unenhanced CT, whatever their size.',
          next: 'hormones',
        },
        { label: 'Repeat CT in 6–12 months to confirm stability', verdict: 'low-value', feedback: 'Not needed for a homogeneous ≤10 HU mass; this is outdated advice.', next: 'hormones' },
        { label: 'CT-guided biopsy to confirm it is benign', verdict: 'harmful', feedback: 'Biopsy rarely helps, has complications, and must never precede exclusion of phaeochromocytoma.', next: 'hormones' },
      ],
    },
    hormones: {
      title: 'Hormonal work-up',
      narrative: ['You plan the functional assessment.'],
      question: 'Which tests?',
      options: [
        {
          label: 'A 1-mg overnight dexamethasone suppression test',
          verdict: 'best',
          feedback: 'Every patient gets a 1-mg DST. Metanephrines are unnecessary at ≤10 HU, and aldosterone/renin is indicated only with hypertension or hypokalaemia.',
          next: 'dst',
        },
        {
          label: 'A full panel: metanephrines, aldosterone/renin, cortisol, androgens',
          verdict: 'low-value',
          feedback: 'Most of these are not indicated here; each adds false-positive risk. A DST is done.',
          next: 'dst',
        },
        { label: 'No hormonal tests, because it is benign on imaging', verdict: 'low-value', feedback: 'Benign adenomas can still secrete cortisol autonomously; the DST is recommended for all.', next: 'dst' },
      ],
    },
    dst: {
      title: 'Result',
      narrative: ['Morning cortisol after 1 mg dexamethasone at 23:00.'],
      data: [{ label: 'Cortisol', value: '38 nmol/L (1.4 µg/dL)', flag: 'negative' }],
      question: 'Interpretation and follow-up?',
      options: [
        { label: 'Normal suppression: no further follow-up needed', verdict: 'best', feedback: 'Cortisol ≤50 nmol/L (1.8 µg/dL) is normal suppression. Benign imaging plus normal function means the cascade stops here.', next: 'end' },
        { label: 'Repeat the DST and adrenal imaging every year for 5 years', verdict: 'low-value', feedback: 'Not recommended after a benign, non-functioning adenoma unless new clinical features appear.', next: 'end' },
      ],
    },
    end: {
      title: 'Debrief',
      narrative: [],
      teaching: [
        'Homogeneous adrenal masses ≤10 HU on unenhanced CT are benign: no further imaging, regardless of size (ESE/ENSAT 2023).',
        'All patients get a 1-mg DST; cortisol >50 nmol/L (1.8 µg/dL) suggests autonomous cortisol secretion.',
        'Metanephrines are unnecessary for ≤10 HU lesions; aldosterone/renin only with hypertension or hypokalaemia.',
        'Never biopsy before excluding phaeochromocytoma.',
        'Incidental findings are where cascades start: 99% of surveyed internists had seen one, and most reported patient harm.',
      ],
    },
  },
};

export const cases: ClinicalCase[] = [chestPain, pe, sepsis, asb, cdiff, thyroid, incidentaloma];

export const caseById = (id: string | undefined) => cases.find((c) => c.id === id);

export type { ClinicalCase, CaseNode, CaseOption, Verdict } from './types';
