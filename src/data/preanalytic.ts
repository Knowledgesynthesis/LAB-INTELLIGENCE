import type { SourceId } from './sources';

/** Signatures of common pre-analytic errors and assay interferences. */
export interface ErrorPattern {
  id: string;
  name: string;
  signature: string;
  clue: string;
  action: string;
  sources: SourceId[];
}

export const errorPatterns: ErrorPattern[] = [
  {
    id: 'haemolysis',
    name: 'Haemolysis',
    signature: '↑ potassium, LDH, AST, phosphate, magnesium',
    clue: 'Difficult or slow draw, small needle, vigorous mixing; the laboratory’s haemolysis index is raised.',
    action: 'Redraw with a good technique. Do not “correct” potassium for haemolysis.',
    sources: ['lippi2008'],
  },
  {
    id: 'edta',
    name: 'K₂-EDTA contamination',
    signature: 'Very high potassium with very low calcium, magnesium and ALP',
    clue: 'Wrong order of draw or decanting from a full blood count tube; the patient is well with a normal ECG.',
    action: 'Redraw using the correct order of draw (EDTA after serum and heparin tubes).',
    sources: ['cornes2008', 'smellie2007'],
  },
  {
    id: 'drip',
    name: 'Drip-arm contamination',
    signature: 'Dilution of most analytes, plus whatever is in the bag (glucose, sodium and chloride, potassium)',
    clue: 'An infusion is running in the arm the sample came from; results jump and then return to baseline.',
    action: 'Redraw from the other arm, or stop the infusion before sampling.',
    sources: ['simundic2018'],
  },
  {
    id: 'delay',
    name: 'Delayed separation or cold storage',
    signature: '↑ potassium and phosphate, ↓ glucose',
    clue: 'Sample left unseparated for hours or refrigerated as whole blood (common in community samples). Glucose falls about 5–7% per hour without an inhibitor.',
    action: 'Separate promptly; use a glycolysis-inhibiting tube or separate quickly for glucose.',
    sources: ['smellie2007', 'sacks2023'],
  },
  {
    id: 'fist',
    name: 'Fist clenching and prolonged tourniquet',
    signature: 'Isolated ↑ potassium',
    clue: 'Repeated fist pumping during collection; potassium is normal on a careful repeat.',
    action: 'Ask the patient not to clench; release the tourniquet within a minute.',
    sources: ['don1990', 'simundic2018'],
  },
  {
    id: 'cells',
    name: 'Very high platelets or white cells',
    signature: 'High serum potassium, normal plasma potassium',
    clue: 'Thrombocytosis or leukaemia; potassium leaks from cells during clotting or handling.',
    action: 'Measure potassium in heparin plasma or on a blood gas analyser, gently handled.',
    sources: ['smellie2007'],
  },
  {
    id: 'pseudona',
    name: 'Pseudohyponatraemia',
    signature: 'Low sodium on the main analyser, normal on a blood gas (direct ISE); normal osmolality',
    clue: 'Severe hypertriglyceridaemia or paraproteinaemia displaces plasma water.',
    action: 'Check sodium by direct ISE before treating.',
    sources: ['fortgens2011'],
  },
  {
    id: 'clumps',
    name: 'Pseudothrombocytopenia',
    signature: 'Very low platelet count with no bleeding',
    clue: 'Analyser flags platelet clumps; EDTA-dependent antibodies make platelets aggregate in the tube.',
    action: 'Review the blood film and recount in a citrate tube.',
    sources: ['lardinois2021'],
  },
  {
    id: 'biotin',
    name: 'Biotin interference',
    signature: 'Sandwich assays falsely low (TSH, troponin, PTH, hCG); competitive assays falsely high (free T4, free T3)',
    clue: 'High-dose biotin supplements (hair, skin, nails; some neurological conditions); results look like hyperthyroidism in a well patient.',
    action: 'Ask about supplements; stop biotin and repeat, or use an assay that does not rely on biotin–streptavidin.',
    sources: ['li2020'],
  },
  {
    id: 'heterophile',
    name: 'Heterophile antibodies',
    signature: 'Persistent result that does not fit the clinical picture (hCG, troponin, TSH, tumour markers)',
    clue: 'Non-linear on dilution; differs on another platform; urine hCG negative while serum is positive.',
    action: 'Ask the laboratory to dilute, use blocking reagents or a different platform.',
    sources: ['bolstad2013'],
  },
  {
    id: 'hook',
    name: 'High-dose hook effect',
    signature: 'Falsely low result when the true concentration is extremely high (prolactin, hCG, tumour markers)',
    clue: 'Result is far lower than the clinical picture predicts, e.g. a modest prolactin with a giant pituitary tumour.',
    action: 'Ask the laboratory to repeat after dilution.',
    sources: ['stjean1996'],
  },
  {
    id: 'wbit',
    name: 'Wrong blood in tube',
    signature: 'Sudden change in several stable characteristics at once (e.g. haemoglobin and MCV), then back to baseline',
    clue: 'A delta check fails without a clinical explanation; a second patient was bled at the same time.',
    action: 'Redraw with positive patient identification and label at the bedside. Never relabel a tube.',
    sources: ['simundic2018'],
  },
];

export const patternById = (id: string) => errorPatterns.find((p) => p.id === id);

export interface DetectiveCase {
  id: string;
  vignette: string;
  results: Array<{ label: string; value: string; flag?: 'high' | 'low' }>;
  answer: string;
  options: string[];
  explanation: string;
}

/** Practice items for the pre-analytic lab. Options and answers are ErrorPattern ids or 'real'. */
export const detectiveCases: DetectiveCase[] = [
  {
    id: 'd-haem',
    vignette: 'Emergency department, difficult cannulation, blood drawn through a 23-gauge butterfly after several attempts. Creatinine is normal and the ECG is normal.',
    results: [
      { label: 'Potassium', value: '6.1 mmol/L', flag: 'high' },
      { label: 'LDH', value: '480 U/L', flag: 'high' },
      { label: 'AST', value: '62 U/L', flag: 'high' },
      { label: 'Haemolysis index', value: '3+', flag: 'high' },
    ],
    answer: 'haemolysis',
    options: ['haemolysis', 'edta', 'real', 'delay'],
    explanation: 'Red cells contain about 25 times more potassium than plasma, plus LDH and AST. A raised haemolysis index confirms it. Redraw.',
  },
  {
    id: 'd-edta',
    vignette: 'A well 50-year-old at a clinic visit. The blood count tube was filled first, then the chemistry tube. ECG normal.',
    results: [
      { label: 'Potassium', value: '9.2 mmol/L', flag: 'high' },
      { label: 'Calcium', value: '0.9 mmol/L', flag: 'low' },
      { label: 'Magnesium', value: '0.35 mmol/L', flag: 'low' },
      { label: 'ALP', value: '12 U/L', flag: 'low' },
    ],
    answer: 'edta',
    options: ['real', 'edta', 'haemolysis', 'cells'],
    explanation: 'Potassium EDTA adds potassium and chelates calcium, magnesium and the zinc that ALP needs. A potassium of 9 with a normal ECG in a well person is almost never real.',
  },
  {
    id: 'd-drip',
    vignette: 'A post-operative patient, alert and comfortable, has 5% glucose running into the left forearm. The sample was taken from the left antecubital fossa. Capillary glucose is 5.8 mmol/L.',
    results: [
      { label: 'Glucose', value: '33 mmol/L', flag: 'high' },
      { label: 'Sodium', value: '126 mmol/L', flag: 'low' },
      { label: 'Potassium', value: '3.3 mmol/L', flag: 'low' },
      { label: 'Calcium', value: '2.0 mmol/L', flag: 'low' },
    ],
    answer: 'drip',
    options: ['real', 'drip', 'pseudona', 'delay'],
    explanation: 'Infusion fluid has diluted everything and added glucose. The capillary glucose gives it away. Redraw from the other arm.',
  },
  {
    id: 'd-delay',
    vignette: 'A community sample taken on Friday afternoon, stored unseparated in a fridge, and analysed on Monday morning. The patient is well and not diabetic.',
    results: [
      { label: 'Potassium', value: '6.8 mmol/L', flag: 'high' },
      { label: 'Glucose', value: '1.9 mmol/L', flag: 'low' },
      { label: 'Phosphate', value: '1.9 mmol/L', flag: 'high' },
      { label: 'Haemolysis index', value: 'Normal' },
    ],
    answer: 'delay',
    options: ['delay', 'real', 'haemolysis', 'fist'],
    explanation: 'Cold stops the sodium–potassium pump so potassium leaks out of cells; cells keep consuming glucose. No haemolysis is needed for either.',
  },
  {
    id: 'd-fist',
    vignette: 'An outpatient with hard-to-find veins was asked to pump their fist for two minutes with the tourniquet on. Renal function is normal and no drugs affect potassium.',
    results: [
      { label: 'Potassium', value: '6.0 mmol/L', flag: 'high' },
      { label: 'Haemolysis index', value: 'Normal' },
      { label: 'Creatinine', value: '74 µmol/L' },
    ],
    answer: 'fist',
    options: ['real', 'fist', 'edta', 'cells'],
    explanation: 'Forearm muscle contraction releases potassium locally. A careful repeat without clenching is normal.',
  },
  {
    id: 'd-cells',
    vignette: 'A patient with essential thrombocythaemia has repeatedly “high” potassium without ECG changes.',
    results: [
      { label: 'Platelets', value: '1,250 × 10⁹/L', flag: 'high' },
      { label: 'Serum potassium', value: '6.3 mmol/L', flag: 'high' },
      { label: 'Heparin plasma potassium', value: '4.4 mmol/L' },
    ],
    answer: 'cells',
    options: ['real', 'cells', 'haemolysis', 'edta'],
    explanation: 'Platelets release potassium during clotting, so serum potassium overstates the true value. Plasma potassium is the real one.',
  },
  {
    id: 'd-pseudona',
    vignette: 'A man with acute pancreatitis has lipaemic serum. He is euvolaemic and neurologically normal.',
    results: [
      { label: 'Sodium (main analyser)', value: '124 mmol/L', flag: 'low' },
      { label: 'Sodium (blood gas, direct ISE)', value: '138 mmol/L' },
      { label: 'Triglycerides', value: '55 mmol/L', flag: 'high' },
      { label: 'Measured osmolality', value: '291 mOsm/kg' },
    ],
    answer: 'pseudona',
    options: ['real', 'pseudona', 'drip', 'delay'],
    explanation: 'Indirect ISE methods dilute the sample and assume normal plasma water. Lipids displace water, so sodium reads falsely low. Direct ISE and a normal osmolality give the true picture.',
  },
  {
    id: 'd-clumps',
    vignette: 'A pre-operative blood count in a well woman with no bruising or bleeding. The analyser flags platelet aggregates.',
    results: [
      { label: 'Platelets (EDTA)', value: '22 × 10⁹/L', flag: 'low' },
      { label: 'Platelets (citrate tube)', value: '214 × 10⁹/L' },
    ],
    answer: 'clumps',
    options: ['real', 'clumps', 'edta', 'haemolysis'],
    explanation: 'EDTA-dependent antibodies clump platelets in the tube. Check the film and recount in citrate before cancelling surgery or transfusing.',
  },
  {
    id: 'd-biotin',
    vignette: 'A well woman taking 10 mg biotin daily for her nails. No goitre, no eye signs, resting pulse 68.',
    results: [
      { label: 'TSH', value: '<0.01 mIU/L', flag: 'low' },
      { label: 'Free T4', value: '38 pmol/L', flag: 'high' },
      { label: 'Free T3', value: '11 pmol/L', flag: 'high' },
    ],
    answer: 'biotin',
    options: ['real', 'biotin', 'heterophile', 'hook'],
    explanation: 'Biotin falsely lowers sandwich assays (TSH) and falsely raises competitive assays (free T4, T3): a perfect imitation of Graves’ disease, sometimes with “positive” TRAb too.',
  },
  {
    id: 'd-heterophile',
    vignette: 'An asymptomatic woman has a persistently raised TSH with normal free T4 for a year despite increasing levothyroxine doses. She works with animals.',
    results: [
      { label: 'TSH', value: '18 mIU/L', flag: 'high' },
      { label: 'TSH after dilution', value: 'Non-linear' },
      { label: 'TSH on another platform', value: '2.1 mIU/L' },
    ],
    answer: 'heterophile',
    options: ['real', 'heterophile', 'biotin', 'hook'],
    explanation: 'Heterophile antibodies bridge the two antibodies of a sandwich assay, creating signal without TSH. Non-linearity and a normal result on another platform are the tell-tales.',
  },
  {
    id: 'd-hook',
    vignette: 'A man with headaches and a bitemporal field defect has a 4.5-cm invasive pituitary tumour.',
    results: [{ label: 'Prolactin', value: '62 µg/L', flag: 'high' }],
    answer: 'hook',
    options: ['real', 'hook', 'heterophile', 'biotin'],
    explanation: 'A giant prolactinoma usually produces prolactin in the thousands. Antibody saturation in a one-step assay can make it read modestly raised. Diluted, it may be thousands — and the treatment is a dopamine agonist, not surgery.',
  },
  {
    id: 'd-wbit',
    vignette: 'A stable inpatient with no bleeding. Yesterday and today’s second sample agree; this morning’s first sample does not.',
    results: [
      { label: 'Haemoglobin (yesterday → today)', value: '145 → 92 g/L', flag: 'low' },
      { label: 'MCV (yesterday → today)', value: '82 → 97 fL', flag: 'high' },
      { label: 'Repeat today', value: 'Hb 143 g/L, MCV 83 fL' },
    ],
    answer: 'wbit',
    options: ['real', 'wbit', 'drip', 'haemolysis'],
    explanation: 'MCV is very stable within a person. A simultaneous jump in haemoglobin and MCV that reverses on repeat means the sample came from someone else — and that patient may have the wrong result too.',
  },
];

export const optionLabel = (id: string): string => (id === 'real' ? 'A true result — treat the patient' : (patternById(id)?.name ?? id));
