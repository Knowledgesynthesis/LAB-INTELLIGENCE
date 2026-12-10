import { biovar } from '@/data/biovar';
import { lrNegative, lrPositive, npv, postTestProb, ppv } from '@/lib/math/probability';
import { pAnyAbnormal, rcv } from '@/lib/math/variation';
import { fmtNum } from '@/lib/format';

export type GymKind = 'post' | 'ppv' | 'npv' | 'lrpos' | 'lrneg' | 'rcv' | 'threshold' | 'multiplicity';

export interface GymProblem {
  kind: GymKind;
  prompt: string;
  /** in display units */
  answer: number;
  tolerance: number;
  unit: '%' | '';
  solution: string[];
}

const pick = <T,>(rand: () => number, xs: readonly T[]): T => xs[Math.floor(rand() * xs.length) % xs.length];
const p1 = (x: number) => `${fmtNum(x * 100, x * 100 < 10 ? 1 : 0)}%`;

export const gymKinds: GymKind[] = ['post', 'ppv', 'npv', 'lrpos', 'lrneg', 'rcv', 'threshold', 'multiplicity'];

/** Generates a calculation drill. Deterministic for a given random source. */
export function makeProblem(rand: () => number, kind: GymKind = pick(rand, gymKinds)): GymProblem {
  switch (kind) {
    case 'post': {
      const pre = pick(rand, [0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]);
      const lr = pick(rand, [0.05, 0.1, 0.2, 0.3, 0.5, 2, 3, 5, 8, 10, 20]);
      const post = postTestProb(pre, lr);
      const odds = pre / (1 - pre);
      return {
        kind,
        prompt: `Pre-test probability ${p1(pre)}. The result has a likelihood ratio of ${lr}. What is the post-test probability?`,
        answer: post * 100,
        tolerance: post < 0.1 ? 0.5 : 1.5,
        unit: '%',
        solution: [
          `Pre-test odds = ${fmtNum(pre, 2)} ÷ ${fmtNum(1 - pre, 2)} = ${fmtNum(odds, 3)}`,
          `Post-test odds = ${fmtNum(odds, 3)} × ${lr} = ${fmtNum(odds * lr, 3)}`,
          `Probability = ${fmtNum(odds * lr, 3)} ÷ (1 + ${fmtNum(odds * lr, 3)}) = ${p1(post)}`,
        ],
      };
    }
    case 'ppv':
    case 'npv': {
      const prev = pick(rand, [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3]);
      const sn = pick(rand, [0.8, 0.9, 0.95, 0.99]);
      const sp = pick(rand, [0.8, 0.9, 0.95, 0.98, 0.99]);
      const n = 10000;
      const d = n * prev;
      const tp = d * sn;
      const fn = d - tp;
      const fp = (n - d) * (1 - sp);
      const tn = n - d - fp;
      const value = kind === 'ppv' ? ppv(prev, sn, sp) : npv(prev, sn, sp);
      return {
        kind,
        prompt: `Prevalence ${p1(prev)}, sensitivity ${p1(sn)}, specificity ${p1(sp)}. What is the ${kind === 'ppv' ? 'positive' : 'negative'} predictive value?`,
        answer: value * 100,
        tolerance: kind === 'ppv' ? (value < 0.1 ? 0.5 : 1.5) : 0.3,
        unit: '%',
        solution: [
          `Of ${n.toLocaleString('en-US')} people, ${fmtNum(d, 0)} have the disease: ${fmtNum(tp, 0)} test positive, ${fmtNum(fn, 0)} negative.`,
          `Of ${fmtNum(n - d, 0)} without it, ${fmtNum(fp, 0)} test positive and ${fmtNum(tn, 0)} negative.`,
          kind === 'ppv'
            ? `PPV = ${fmtNum(tp, 0)} ÷ (${fmtNum(tp, 0)} + ${fmtNum(fp, 0)}) = ${fmtNum(value * 100, 1)}%`
            : `NPV = ${fmtNum(tn, 0)} ÷ (${fmtNum(tn, 0)} + ${fmtNum(fn, 0)}) = ${fmtNum(value * 100, 2)}%`,
        ],
      };
    }
    case 'lrpos':
    case 'lrneg': {
      const sn = pick(rand, [0.7, 0.8, 0.85, 0.9, 0.95]);
      const sp = pick(rand, [0.6, 0.7, 0.8, 0.9, 0.95]);
      const value = kind === 'lrpos' ? lrPositive(sn, sp) : lrNegative(sn, sp);
      return {
        kind,
        prompt: `Sensitivity ${p1(sn)}, specificity ${p1(sp)}. What is the ${kind === 'lrpos' ? 'positive' : 'negative'} likelihood ratio?`,
        answer: value,
        tolerance: Math.max(0.01, value * 0.03),
        unit: '',
        solution:
          kind === 'lrpos'
            ? [`LR+ = sensitivity ÷ (1 − specificity) = ${sn} ÷ ${fmtNum(1 - sp, 2)} = ${fmtNum(value, 2)}`]
            : [`LR− = (1 − sensitivity) ÷ specificity = ${fmtNum(1 - sn, 2)} ÷ ${sp} = ${fmtNum(value, 3)}`],
      };
    }
    case 'rcv': {
      const a = pick(rand, biovar);
      const cva = Math.round(a.cvi * 0.5 * 10) / 10;
      const value = rcv(cva, a.cvi);
      return {
        kind,
        prompt: `${a.analyte}: CVI ${a.cvi}%, analytical CV ${cva}%. What percentage change between two results is significant (two-sided 95%)?`,
        answer: value,
        tolerance: Math.max(0.5, value * 0.03),
        unit: '%',
        solution: [`RCV = 2.77 × √(${cva}² + ${a.cvi}²) = 2.77 × ${fmtNum(Math.sqrt(cva * cva + a.cvi * a.cvi), 2)} = ${fmtNum(value, 1)}%`],
      };
    }
    case 'threshold': {
      const harm = pick(rand, [1, 2, 3, 5]);
      const benefit = pick(rand, [4, 8, 10, 15, 20]);
      const value = harm / (harm + benefit);
      return {
        kind,
        prompt: `Treating a patient with the disease gives a net benefit of ${benefit} units; treating a patient without it causes ${harm} unit${harm > 1 ? 's' : ''} of harm. What is the treatment threshold?`,
        answer: value * 100,
        tolerance: 1,
        unit: '%',
        solution: [`Threshold = harm ÷ (harm + benefit) = ${harm} ÷ (${harm} + ${benefit}) = ${fmtNum(value * 100, 1)}%`],
      };
    }
    case 'multiplicity': {
      const n = pick(rand, [5, 8, 10, 12, 15, 20, 25]);
      const value = pAnyAbnormal(n);
      return {
        kind,
        prompt: `A healthy person has ${n} independent tests, each with a 95% reference interval. What is the chance that at least one result is outside the interval?`,
        answer: value * 100,
        tolerance: 1.5,
        unit: '%',
        solution: [`P = 1 − 0.95^${n} = 1 − ${fmtNum(0.95 ** n, 3)} = ${fmtNum(value * 100, 1)}%`],
      };
    }
  }
}
