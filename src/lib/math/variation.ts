/**
 * Biological and analytical variation (Fraser & Harris, Crit Rev Clin Lab Sci 1989).
 * CVs are percentages.
 */

/** Classic symmetric reference change value: √2 · Z · √(CVA² + CVI²). */
export function rcv(cva: number, cvi: number, z = 1.96): number {
  return Math.SQRT2 * z * Math.sqrt(cva * cva + cvi * cvi);
}

/**
 * Log-normal (asymmetric) RCV (Fokkema et al., Clin Chem 2006): a rise needs to be
 * larger than a fall. Important for analytes with high variation (e.g. CRP, troponin).
 */
export function rcvLogNormal(cva: number, cvi: number, z = 1.96): { up: number; down: number } {
  const sigma = Math.sqrt(Math.log(1 + (cva / 100) ** 2) + Math.log(1 + (cvi / 100) ** 2));
  return {
    up: (Math.exp(Math.SQRT2 * z * sigma) - 1) * 100,
    down: (Math.exp(-Math.SQRT2 * z * sigma) - 1) * 100,
  };
}

export function percentChange(first: number, second: number): number {
  return ((second - first) / first) * 100;
}

/**
 * Chance that at least one of n independent results falls outside a reference
 * interval that contains `inside` (default 95%) of healthy people.
 */
export function pAnyAbnormal(n: number, inside = 0.95): number {
  return 1 - inside ** n;
}

/** Index of individuality (CVI / CVG); < 0.6 means population limits hide meaningful personal change. */
export function indexOfIndividuality(cvi: number, cvg: number): number {
  return cvi / cvg;
}
