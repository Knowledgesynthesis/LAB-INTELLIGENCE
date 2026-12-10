import type { SourceId } from '../sources';

export type Verdict = 'best' | 'acceptable' | 'low-value' | 'harmful';

export interface CaseOption {
  label: string;
  verdict: Verdict;
  feedback: string;
  next: string;
}

export interface CaseDatum {
  label: string;
  value: string;
  flag?: 'high' | 'low' | 'positive' | 'negative';
}

export interface CaseNode {
  title: string;
  narrative: string[];
  data?: CaseDatum[];
  /** probability of the target condition at this point, shown on the case meter */
  probability?: { before?: number; now: number; note: string };
  question?: string;
  options?: CaseOption[];
  /** debrief points on the final node */
  teaching?: string[];
}

export interface ClinicalCase {
  id: string;
  title: string;
  setting: string;
  summary: string;
  minutes: number;
  lessons: string[];
  /** label and thresholds for the probability meter (log scale) */
  meter?: { label: string; thresholds: Array<{ p: number; label: string }> };
  start: string;
  nodes: Record<string, CaseNode>;
  sources: SourceId[];
}
