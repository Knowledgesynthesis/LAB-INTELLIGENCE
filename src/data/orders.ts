import type { SourceId } from './sources';

/** Orders to classify in the "value or not?" drill. */
export interface OrderItem {
  id: string;
  order: string;
  context: string;
  value: 'high' | 'low';
  why: string;
  sources: SourceId[];
}

export const orderItems: OrderItem[] = [
  {
    id: 'o-cataract',
    order: 'Blood count, electrolytes and ECG',
    context: 'Routine work-up before cataract surgery in a stable 72-year-old',
    value: 'low',
    why: 'In a randomised trial of 19,557 operations, routine testing did not reduce complications.',
    sources: ['schein2000'],
  },
  {
    id: 'o-daily',
    order: 'Daily blood count and chemistry panel',
    context: 'Clinically stable inpatient on day 4, no change in treatment planned',
    value: 'low',
    why: 'Repetitive testing in stable patients adds phlebotomy blood loss, anaemia and downstream testing without changing care.',
    sources: ['eaton2017', 'salisbury2011'],
  },
  {
    id: 'o-vitd',
    order: '25-hydroxyvitamin D level',
    context: 'Healthy 45-year-old at an annual check, no bone disease or malabsorption',
    value: 'low',
    why: 'The Endocrine Society (2024) suggests against routine 25(OH)D testing in the general population.',
    sources: ['demay2024'],
  },
  {
    id: 'o-ucx-older',
    order: 'Urinalysis and urine culture',
    context: 'Nursing-home resident, mild confusion, no fever, no urinary or systemic signs',
    value: 'low',
    why: 'Bacteriuria is common and usually asymptomatic in older adults. Look for other causes of delirium and observe rather than treat.',
    sources: ['nicolle2019'],
  },
  {
    id: 'o-ucx-preg',
    order: 'Urine culture',
    context: 'Asymptomatic woman at her first antenatal visit',
    value: 'high',
    why: 'Pregnancy is one of the few situations where screening for and treating asymptomatic bacteriuria is recommended.',
    sources: ['nicolle2019'],
  },
  {
    id: 'o-cdiff',
    order: 'C. difficile PCR',
    context: 'Three loose stools in 24 hours; started on lactulose yesterday',
    value: 'low',
    why: 'Test only unexplained, new-onset diarrhoea (≥3 unformed stools in 24 h) in patients not taking laxatives; PCR also detects harmless colonisation.',
    sources: ['mcdonald2018', 'polage2015'],
  },
  {
    id: 'o-bcx-cellulitis',
    order: 'Blood cultures',
    context: 'Uncomplicated lower-leg cellulitis, normal vital signs',
    value: 'low',
    why: 'Bacteraemia is uncommon in uncomplicated cellulitis (pre-test probability <10%), so cultures rarely change management.',
    sources: ['fabre2020'],
  },
  {
    id: 'o-bcx-shock',
    order: 'Blood cultures before antimicrobials',
    context: 'Suspected septic shock from an unknown source',
    value: 'high',
    why: 'Obtain blood cultures as soon as possible, ideally before antimicrobials — but never delay antimicrobials beyond the first hour to get them.',
    sources: ['prescott2026'],
  },
  {
    id: 'o-trop',
    order: 'High-sensitivity troponin at 0 and 1–2 hours',
    context: 'Emergency patient with acute chest pain and a non-diagnostic ECG',
    value: 'high',
    why: 'Rapid hs-troponin algorithms safely rule out myocardial infarction and speed up discharge.',
    sources: ['byrne2023', 'gulati2021'],
  },
  {
    id: 'o-ddimer-high',
    order: 'D-dimer',
    context: 'Suspected PE with a high clinical probability (PE is the most likely diagnosis, unilateral leg swelling)',
    value: 'low',
    why: 'At high pre-test probability a negative D-dimer cannot exclude PE safely; go straight to imaging.',
    sources: ['creager2026'],
  },
  {
    id: 'o-tsh-first',
    order: 'TSH, with free T4 only if TSH is abnormal',
    context: 'Fatigue and weight gain in a primary-care patient',
    value: 'high',
    why: 'TSH is the most sensitive single test for primary thyroid dysfunction; reflex free T4 avoids a second visit.',
    sources: ['garber2012'],
  },
  {
    id: 'o-thyroid-panel',
    order: 'TSH, free T4, free T3, reverse T3 and thyroid antibodies',
    context: 'First-line test for fatigue',
    value: 'low',
    why: 'Free T3 should not be used to diagnose hypothyroidism. Start with TSH and add tests only to answer a specific question.',
    sources: ['garber2012'],
  },
  {
    id: 'o-dst',
    order: '1-mg overnight dexamethasone suppression test',
    context: 'Newly found 2.5-cm adrenal incidentaloma',
    value: 'high',
    why: 'Every adrenal incidentaloma needs assessment for cortisol excess, even without symptoms.',
    sources: ['fassnacht2023'],
  },
  {
    id: 'o-adrenal-ct',
    order: 'Repeat adrenal CT in 12 months',
    context: 'Homogeneous 2-cm adrenal mass with 6 Hounsfield units on unenhanced CT',
    value: 'low',
    why: 'A homogeneous mass ≤10 HU is benign; no further imaging is needed regardless of size.',
    sources: ['fassnacht2023'],
  },
];
