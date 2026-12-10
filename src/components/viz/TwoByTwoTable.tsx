import type { Counts } from '@/lib/math/probability';
import { metricsFromCounts } from '@/lib/math/probability';
import { cn } from '@/lib/cn';
import { fmtInt, fmtLr, pct } from '@/lib/format';
import { C } from './scales';
import { ScrollX } from '@/components/ui/ScrollX';

type Focus = 'sensitivity' | 'specificity' | 'ppv' | 'npv' | null;

const cellsInFocus: Record<Exclude<Focus, null>, Array<keyof Counts>> = {
  sensitivity: ['tp', 'fn'],
  specificity: ['fp', 'tn'],
  ppv: ['tp', 'fp'],
  npv: ['fn', 'tn'],
};

/** 2×2 table with derived measures. Hovering or focusing a measure outlines the cells it uses. */
export function TwoByTwoTable({ counts, focus = null, onFocus }: { counts: Counts; focus?: Focus; onFocus?: (f: Focus) => void }) {
  const m = metricsFromCounts(counts);
  const inFocus = (k: keyof Counts) => focus !== null && cellsInFocus[focus].includes(k);
  const cell = (k: keyof Counts, label: string) => (
    <td className={cn('border border-line px-2 py-2 text-center transition-shadow', inFocus(k) && 'bg-accent-soft shadow-[inset_0_0_0_2px_var(--accent)]')}>
      <div className="tnum text-lg font-semibold text-ink">{fmtInt(counts[k])}</div>
      <div className="text-[0.7rem] text-ink-2">{label}</div>
    </td>
  );
  const measures: Array<{ key: Exclude<Focus, null>; label: string; value: string; formula: string }> = [
    { key: 'sensitivity', label: 'Sensitivity', value: pct(m.sensitivity), formula: 'TP / (TP + FN)' },
    { key: 'specificity', label: 'Specificity', value: pct(m.specificity), formula: 'TN / (TN + FP)' },
    { key: 'ppv', label: 'PPV', value: pct(m.ppv), formula: 'TP / (TP + FP)' },
    { key: 'npv', label: 'NPV', value: pct(m.npv), formula: 'TN / (TN + FN)' },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <ScrollX label="2 by 2 table">
        <table className="w-full min-w-[19rem] border-collapse text-sm">
          <caption className="sr-only">2 by 2 table of test result against disease status</caption>
          <thead>
            <tr>
              <th className="p-2" />
              <th scope="col" className="p-2 text-xs font-semibold text-ink">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden className="size-2 rounded-full" style={{ background: C.pos }} /> Disease
                </span>
              </th>
              <th scope="col" className="p-2 text-xs font-semibold text-ink">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden className="size-2 rounded-full" style={{ background: C.neg }} /> No disease
                </span>
              </th>
              <th scope="col" className="p-2 text-xs font-medium text-ink-2">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="p-2 text-left text-xs font-semibold text-ink">
                Test +
              </th>
              {cell('tp', 'true positive')}
              {cell('fp', 'false positive')}
              <td className="tnum p-2 text-center text-ink-2">{fmtInt(counts.tp + counts.fp)}</td>
            </tr>
            <tr>
              <th scope="row" className="p-2 text-left text-xs font-semibold text-ink">
                Test −
              </th>
              {cell('fn', 'false negative')}
              {cell('tn', 'true negative')}
              <td className="tnum p-2 text-center text-ink-2">{fmtInt(counts.fn + counts.tn)}</td>
            </tr>
            <tr>
              <th scope="row" className="p-2 text-left text-xs font-medium text-ink-2">
                Total
              </th>
              <td className="tnum p-2 text-center text-ink-2">{fmtInt(counts.tp + counts.fn)}</td>
              <td className="tnum p-2 text-center text-ink-2">{fmtInt(counts.fp + counts.tn)}</td>
              <td className="tnum p-2 text-center text-ink-2">{fmtInt(m.n)}</td>
            </tr>
          </tbody>
        </table>
      </ScrollX>
      <div className="grid grid-cols-2 gap-2 self-start">
        {/* each measure highlights the cells its formula uses, on hover or keyboard focus */}
        <ul className="col-span-2 grid grid-cols-2 gap-2">
          {measures.map((x) => (
            <li key={x.key}>
              <button
                type="button"
                onMouseEnter={() => onFocus?.(x.key)}
                onMouseLeave={() => onFocus?.(null)}
                onFocus={() => onFocus?.(x.key)}
                onBlur={() => onFocus?.(null)}
                className={cn('w-full rounded-xl border px-3 py-2 text-left', focus === x.key ? 'border-accent bg-accent-soft' : 'border-line bg-card')}
              >
                <span className="block text-xs font-medium text-ink-2">{x.label}</span>
                <span className="tnum block text-xl font-semibold text-ink">{x.value}</span>
                <span className="block font-mono text-[0.7rem] text-ink-2">{x.formula}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="col-span-2 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-sunken px-3 py-2">
            <span className="text-xs text-ink-2">LR+ </span>
            <span className="tnum font-semibold">{fmtLr(m.lrPos)}</span>
          </div>
          <div className="rounded-xl bg-sunken px-3 py-2">
            <span className="text-xs text-ink-2">LR− </span>
            <span className="tnum font-semibold">{fmtLr(m.lrNeg)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
