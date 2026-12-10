import { describe, expect, it } from 'vitest';
import { lowerFirst } from './format';
import { hashString, optionOrder } from './shuffle';

describe('optionOrder', () => {
  it('returns a permutation that is stable for a key and salt', () => {
    for (let n = 1; n <= 6; n++) {
      const o = optionOrder(n, `q-${n}`, 123);
      expect([...o].sort()).toEqual(Array.from({ length: n }, (_, i) => i));
      expect(optionOrder(n, `q-${n}`, 123)).toEqual(o);
    }
  });
  it('spreads the original first option evenly across positions', () => {
    const counts = [0, 0, 0, 0];
    for (let k = 0; k < 4000; k++) counts[optionOrder(4, `question-${k}`, 99).indexOf(0)]++;
    for (const c of counts) expect(c).toBeGreaterThan(850);
  });
  it('hashes strings to unsigned 32-bit integers', () => {
    expect(hashString('')).toBe(0x811c9dc5);
    expect(hashString('a')).not.toBe(hashString('b'));
    expect(hashString('pv-antigen')).toBeGreaterThanOrEqual(0);
  });
});

describe('lowerFirst', () => {
  it('lower-cases a leading word but keeps acronyms and mixed-case names', () => {
    expect(lowerFirst('Group A strep pharyngitis')).toBe('group A strep pharyngitis');
    expect(lowerFirst('Screening, African populations')).toBe('screening, African populations');
    expect(lowerFirst('A true result — treat the patient')).toBe('a true result — treat the patient');
    expect(lowerFirst('Drip-arm contamination')).toBe('drip-arm contamination');
    expect(lowerFirst('Glucose (fasting plasma)')).toBe('glucose (fasting plasma)');
    for (const keep of ['SARS-CoV-2 infection', 'HbA1c', 'TSH', 'ED patients with low gestalt', 'K₂-EDTA contamination', 'C-reactive protein']) {
      expect(lowerFirst(keep)).toBe(keep);
    }
  });
});
