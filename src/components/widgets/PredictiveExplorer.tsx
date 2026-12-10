import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { Stat } from '@/components/ui/Stat';
import { PpvCurve } from '@/components/viz/PpvCurve';
import { C } from '@/components/viz/scales';
import { testById, type TestAccuracy } from '@/data/tests';
import { naturalFrequencies, npv, ppv } from '@/lib/math/probability';
import { cn } from '@/lib/cn';
import { fmtInt, lowerFirst, pct } from '@/lib/format';

const presetIds = ['radt', 'covid-ag-sympt', 'covid-ag-asympt', 'ddimer', 'hba1c', 'bnp'];

/** PPV/NPV across prevalence for real tests, with a movable prevalence marker. */
export function PredictiveExplorer({ initial = 'covid-ag-asympt' }: { initial?: string }) {
  const start = testById(initial)!;
  const [preset, setPreset] = useState<TestAccuracy | null>(start);
  const [sn, setSn] = useState(start.sensitivity);
  const [sp, setSp] = useState(start.specificity);
  const [prev, setPrev] = useState(start.typicalPrevalence);
  const choose = (t: TestAccuracy) => {
    setPreset(t);
    setSn(t.sensitivity);
    setSp(t.specificity);
    setPrev(t.typicalPrevalence);
  };
  const c = naturalFrequencies(1000, prev, sn, sp);
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium text-ink">Start from a published test</p>
        <div className="flex flex-wrap gap-2">
          {presetIds.map((id) => {
            const t = testById(id)!;
            const active = preset?.id === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => choose(t)}
                className={cn('rounded-full border px-3 py-1.5 text-sm', active ? 'border-accent bg-accent-soft text-ink' : 'border-line text-ink-2 hover:text-ink')}
              >
                {t.test}
                <span className="text-ink-2"> · {lowerFirst(t.setting)}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label="Prevalence" value={prev} onChange={setPrev} min={0.001} max={0.99} log format={(v) => pct(v)} />
        <Slider label="Sensitivity" value={sn} onChange={(v) => { setSn(v); setPreset(null); }} min={0.3} max={0.999} step={0.001} format={(v) => pct(v, 1)} />
        <Slider label="Specificity" value={sp} onChange={(v) => { setSp(v); setPreset(null); }} min={0.3} max={0.999} step={0.001} format={(v) => pct(v, 1)} />
      </div>
      <PpvCurve sn={sn} sp={sp} prevalence={prev} onPrevalence={setPrev} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="PPV" swatch={C.pos} value={pct(ppv(prev, sn, sp))} sub={`${fmtInt(c.tp)} true of ${fmtInt(c.tp + c.fp)} positives per 1,000`} />
        <Stat label="NPV" swatch={C.neg} value={pct(npv(prev, sn, sp))} sub={`${fmtInt(c.fn)} missed among ${fmtInt(c.fn + c.tn)} negatives per 1,000`} />
        <Stat label="Positive results" value={pct((c.tp + c.fp) / 1000)} sub="of everyone tested" />
      </div>
      {preset && (
        <p className="text-xs text-ink-2">
          {preset.test} for {lowerFirst(preset.target)} ({lowerFirst(preset.setting)}): sensitivity {pct(preset.sensitivity, 1)}, specificity{' '}
          {pct(preset.specificity, 1)}. {preset.note}
        </p>
      )}
    </div>
  );
}
