/** Formatting helpers for probabilities, likelihood ratios and counts. */

/**
 * Formats a proportion (0–1) as a percentage with precision that matches its size:
 * small and near-certain values keep a decimal so 0.4% and 99.6% are not rounded away.
 */
export function pct(p: number, digits?: number): string {
  if (!Number.isFinite(p)) return '—';
  if (digits !== undefined) return `${(p * 100).toFixed(digits)}%`;
  if (p <= 0) return '0%';
  if (p >= 1) return '100%';
  if (p < 0.001) return '<0.1%';
  if (p < 0.01) return `${(p * 100).toFixed(1)}%`;
  if (p < 0.1) return `${(p * 100).toFixed(1)}%`;
  if (p <= 0.99) return `${Math.round(p * 100)}%`;
  if (p < 0.999) return `${(p * 100).toFixed(1)}%`;
  return '>99.9%';
}

/** Likelihood ratios: two significant figures below 10, whole numbers above. */
export function fmtLr(lr: number): string {
  if (Number.isNaN(lr)) return '—';
  if (lr === Infinity) return '∞';
  if (lr >= 10) return lr.toFixed(0);
  if (lr >= 1) return lr.toFixed(lr >= 3 ? 1 : 2).replace(/\.?0+$/, (m) => (m.startsWith('.') ? '' : m));
  if (lr >= 0.1) return lr.toFixed(2);
  return lr.toPrecision(2);
}

/** Odds as "a : b" when readable, otherwise a decimal. */
export function fmtOdds(odds: number): string {
  if (!Number.isFinite(odds)) return odds === Infinity ? '∞' : '—';
  if (odds >= 1) return `${odds >= 10 ? odds.toFixed(0) : odds.toFixed(2).replace(/\.?0+$/, '')} : 1`;
  const inv = 1 / odds;
  return `1 : ${inv >= 10 ? inv.toFixed(0) : inv.toFixed(2).replace(/\.?0+$/, '')}`;
}

export function fmtInt(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

export function fmtNum(n: number, digits = 1): string {
  if (!Number.isFinite(n)) return '—';
  const s = n.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
  return s === '-0' ? '0' : s.replace(/^-/, '−');
}

/** Signed percentage-point change, e.g. "+38 points". */
export function fmtPoints(delta: number): string {
  const v = Math.round(delta * 100);
  return `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(v)} points`;
}

/**
 * Lower-cases a leading capitalised word for use mid-sentence, leaving acronyms and
 * mixed-case names alone: "Group A strep" → "group A strep", "HbA1c" and "SARS-CoV-2" unchanged.
 */
export function lowerFirst(s: string): string {
  return s.replace(/^(?:A|[A-Z][a-z]+(?:-[a-z]+)*)(?=[\s,.:;()—–]|$)/, (w) => w.toLowerCase());
}
