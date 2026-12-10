import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { TwoByTwoTable } from '@/components/viz/TwoByTwoTable';
import { naturalFrequencies } from '@/lib/math/probability';
import { fmtInt, pct } from '@/lib/format';

/** 2×2 table driven by prevalence, sensitivity and specificity for a cohort of 1,000. */
export function TableExplorer({ prevalence = 0.2, sensitivity = 0.85, specificity = 0.9 }: { prevalence?: number; sensitivity?: number; specificity?: number }) {
  const [prev, setPrev] = useState(prevalence);
  const [sn, setSn] = useState(sensitivity);
  const [sp, setSp] = useState(specificity);
  const [focus, setFocus] = useState<null | 'sensitivity' | 'specificity' | 'ppv' | 'npv'>(null);
  const counts = naturalFrequencies(1000, prev, sn, sp);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label="Prevalence" value={prev} onChange={setPrev} min={0.01} max={0.9} step={0.01} format={(v) => pct(v, 0)} />
        <Slider label="Sensitivity" value={sn} onChange={setSn} min={0.3} max={1} step={0.01} format={(v) => pct(v, 0)} />
        <Slider label="Specificity" value={sp} onChange={setSp} min={0.3} max={1} step={0.01} format={(v) => pct(v, 0)} />
      </div>
      <TwoByTwoTable counts={counts} focus={focus} onFocus={setFocus} />
      <p className="text-sm text-ink-2">
        Cohort of {fmtInt(1000)}. Hover or tab to a measure to see which cells it uses. Sensitivity and specificity read <em>down</em> the
        columns (people grouped by disease); predictive values read <em>across</em> the rows (people grouped by result).
      </p>
    </div>
  );
}
