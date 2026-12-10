/**
 * Decision logic for the guideline pathways used in lessons and cases.
 * hs-troponin: ESC 0/1-h algorithm (Byrne et al., Eur Heart J 2023), assay-specific cut-offs in ng/L.
 * PE: 2026 AHA/ACC multisociety guideline (Creager et al.) — gestalt → PERC if <15% → D-dimer
 * (YEARS or age-adjusted) if not high → imaging if D-dimer above threshold or high probability.
 */

export interface TroponinAssay {
  id: 'tnt-elecsys' | 'tni-architect';
  name: string;
  veryLow: number;
  low: number;
  noDelta: number;
  high: number;
  delta: number;
}

export const troponinAssays: TroponinAssay[] = [
  { id: 'tnt-elecsys', name: 'hs-cTnT (Elecsys)', veryLow: 5, low: 12, noDelta: 3, high: 52, delta: 5 },
  { id: 'tni-architect', name: 'hs-cTnI (Architect)', veryLow: 4, low: 5, noDelta: 2, high: 64, delta: 6 },
];

export type Tone = 'good' | 'warn' | 'bad' | 'info';

export interface PathwayResult {
  tone: Tone;
  title: string;
  reason: string;
}

export function classifyTroponin(a: TroponinAssay, t0: number, t1: number | null, lateOnset: boolean): PathwayResult {
  if (t0 >= a.high) return { tone: 'bad', title: 'Rule-in', reason: `0-h value ≥ ${a.high} ng/L.` };
  if (t1 !== null && Math.abs(t1 - t0) >= a.delta) return { tone: 'bad', title: 'Rule-in', reason: `1-h change ≥ ${a.delta} ng/L.` };
  if (t0 < a.veryLow && lateOnset) {
    return { tone: 'good', title: 'Rule-out', reason: `0-h value < ${a.veryLow} ng/L with chest pain that began more than 3 hours ago.` };
  }
  if (t1 === null) {
    return {
      tone: 'warn',
      title: 'Needs a 1-h sample',
      reason: t0 < a.veryLow ? 'Very low, but symptoms began 3 hours ago or less.' : 'A single value in this range cannot decide.',
    };
  }
  if (t0 < a.low && Math.abs(t1 - t0) < a.noDelta) {
    return { tone: 'good', title: 'Rule-out', reason: `0-h value < ${a.low} ng/L and 1-h change < ${a.noDelta} ng/L.` };
  }
  return { tone: 'warn', title: 'Observe', reason: 'Neither rule-out nor rule-in criteria met: repeat at 3 hours and consider echocardiography.' };
}

/** PERC: all eight must be absent (Kline 2004). Labels describe a positive item. */
export const percItems = [
  'Age 50 or older',
  'Heart rate 100/min or more',
  'Oxygen saturation below 95%',
  'Haemoptysis',
  'Oestrogen use (contraceptive or hormone therapy)',
  'Previous DVT or PE',
  'Unilateral leg swelling',
  'Surgery or trauma needing hospital care in the past 4 weeks',
] as const;

/** YEARS items (van der Hulle 2017). */
export const yearsItems = ['Clinical signs of DVT', 'Haemoptysis', 'PE is the most likely diagnosis'] as const;

export type Gestalt = 'low' | 'intermediate' | 'high';
export type DimerRule = 'years' | 'age';

/** D-dimer threshold in ng/mL FEU. */
export function dimerThreshold(rule: DimerRule, yearsCount: number, age: number): number {
  if (rule === 'years') return yearsCount === 0 ? 1000 : 500;
  return age > 50 ? age * 10 : 500;
}

export interface PeInput {
  gestalt: Gestalt;
  percPositive: number;
  rule: DimerRule;
  yearsCount: number;
  age: number;
  dimer: number | null;
}

export interface PeResult extends PathwayResult {
  stage: 'perc' | 'dimer' | 'imaging';
  threshold?: number;
}

export function pePathway(x: PeInput): PeResult {
  if (x.gestalt === 'high') {
    return { stage: 'imaging', tone: 'info', title: 'Image now (CTPA)', reason: 'High clinical probability: a negative D-dimer cannot exclude PE. Consider anticoagulation while waiting if bleeding risk allows.' };
  }
  if (x.gestalt === 'low' && x.percPositive === 0) {
    return { stage: 'perc', tone: 'good', title: 'PE excluded — no testing needed', reason: 'Low gestalt (<15%) and all eight PERC criteria absent.' };
  }
  const threshold = dimerThreshold(x.rule, x.yearsCount, x.age);
  if (x.dimer === null) {
    return {
      stage: 'dimer',
      tone: 'warn',
      title: 'D-dimer needed',
      reason: `${x.gestalt === 'low' ? 'PERC is positive' : 'Intermediate probability'}: measure D-dimer. Threshold: ${threshold.toLocaleString('en-US')} ng/mL FEU.`,
      threshold,
    };
  }
  if (x.dimer < threshold) {
    return { stage: 'dimer', tone: 'good', title: 'PE excluded — no imaging', reason: `D-dimer ${x.dimer.toLocaleString('en-US')} < ${threshold.toLocaleString('en-US')} ng/mL FEU.`, threshold };
  }
  return { stage: 'imaging', tone: 'info', title: 'Image (CTPA)', reason: `D-dimer ${x.dimer.toLocaleString('en-US')} ≥ ${threshold.toLocaleString('en-US')} ng/mL FEU.`, threshold };
}
