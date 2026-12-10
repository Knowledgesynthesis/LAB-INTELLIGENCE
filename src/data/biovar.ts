/**
 * Within-subject (CVI) and between-subject (CVG) biological variation, %.
 * Ricós et al. database, 2014 update. The EFLM Biological Variation Database
 * (biologicalvariation.eu) publishes newer, critically appraised estimates for many analytes.
 */
export interface BioVar {
  id: string;
  analyte: string;
  cvi: number;
  cvg: number;
}

export const biovar: BioVar[] = [
  { id: 'na', analyte: 'Sodium', cvi: 0.6, cvg: 0.7 },
  { id: 'k', analyte: 'Potassium', cvi: 4.6, cvg: 5.6 },
  { id: 'ca', analyte: 'Calcium', cvi: 2.1, cvg: 2.5 },
  { id: 'creat', analyte: 'Creatinine', cvi: 5.95, cvg: 14.7 },
  { id: 'urea', analyte: 'Urea', cvi: 12.1, cvg: 18.7 },
  { id: 'glucose', analyte: 'Glucose (fasting plasma)', cvi: 4.5, cvg: 5.8 },
  { id: 'hba1c', analyte: 'HbA1c', cvi: 1.9, cvg: 5.7 },
  { id: 'tsh', analyte: 'TSH', cvi: 19.3, cvg: 24.6 },
  { id: 'ft4', analyte: 'Free T4', cvi: 5.7, cvg: 12.1 },
  { id: 'hb', analyte: 'Haemoglobin', cvi: 2.85, cvg: 6.8 },
  { id: 'plt', analyte: 'Platelets', cvi: 9.1, cvg: 21.9 },
  { id: 'wbc', analyte: 'White cells', cvi: 11.4, cvg: 21.3 },
  { id: 'alt', analyte: 'ALT', cvi: 19.4, cvg: 41.6 },
  { id: 'ast', analyte: 'AST', cvi: 12.3, cvg: 23.1 },
  { id: 'alb', analyte: 'Albumin', cvi: 3.2, cvg: 4.75 },
  { id: 'chol', analyte: 'Total cholesterol', cvi: 5.95, cvg: 15.3 },
  { id: 'ldl', analyte: 'LDL cholesterol', cvi: 7.8, cvg: 20.4 },
  { id: 'hdl', analyte: 'HDL cholesterol', cvi: 7.3, cvg: 21.2 },
  { id: 'tg', analyte: 'Triglycerides', cvi: 19.9, cvg: 32.7 },
  { id: 'crp', analyte: 'C-reactive protein', cvi: 42.2, cvg: 76.3 },
  { id: 'ferritin', analyte: 'Ferritin', cvi: 14.2, cvg: 15.0 },
  { id: 'psa', analyte: 'PSA', cvi: 18.1, cvg: 72.4 },
];
