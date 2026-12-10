import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { Stat } from '@/components/ui/Stat';
import { combineTests } from '@/lib/math/combine';
import { postTestProb } from '@/lib/math/probability';
import { fmtLr, pct } from '@/lib/format';

/** Two tests: series vs parallel combination and the cost of assuming independence. */
export function CombineExplorer({ compact = false }: { compact?: boolean }) {
  const [sn1, setSn1] = useState(0.85);
  const [sp1, setSp1] = useState(0.8);
  const [sn2, setSn2] = useState(0.8);
  const [sp2, setSp2] = useState(0.85);
  const [rho, setRho] = useState(0.4);
  const [pre, setPre] = useState(0.2);
  const c = combineTests({ sn1, sp1, sn2, sp2, rhoD: rho, rhoN: rho });
  const naivePost = postTestProb(pre, c.lrBothPositiveNaive);
  const truePost = postTestProb(pre, c.lrBothPositive);
  const pf = (v: number) => pct(v, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="space-y-3 rounded-xl border border-line p-3">
          <legend className="px-1 text-sm font-semibold text-ink">Test A</legend>
          <Slider label="Sensitivity" value={sn1} onChange={setSn1} min={0.5} max={0.99} step={0.01} format={pf} />
          <Slider label="Specificity" value={sp1} onChange={setSp1} min={0.5} max={0.99} step={0.01} format={pf} />
        </fieldset>
        <fieldset className="space-y-3 rounded-xl border border-line p-3">
          <legend className="px-1 text-sm font-semibold text-ink">Test B</legend>
          <Slider label="Sensitivity" value={sn2} onChange={setSn2} min={0.5} max={0.99} step={0.01} format={pf} />
          <Slider label="Specificity" value={sp2} onChange={setSp2} min={0.5} max={0.99} step={0.01} format={pf} />
        </fieldset>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider
          label="Correlation between results (within each group)"
          value={rho}
          onChange={setRho}
          min={0}
          max={0.9}
          step={0.05}
          format={(v) => v.toFixed(2)}
          hint="0 = conditionally independent; tests of the same biology are usually positively correlated."
        />
        {!compact && <Slider label="Pre-test probability" value={pre} onChange={setPre} min={0.01} max={0.9} step={0.01} format={pf} />}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Series (both must be +)" value={`Sn ${pf(c.series.sensitivity)} · Sp ${pf(c.series.specificity)}`} sub="Confirms: fewer false positives, more misses" />
        <Stat label="Parallel (either +)" value={`Sn ${pf(c.parallel.sensitivity)} · Sp ${pf(c.parallel.specificity)}`} sub="Excludes: fewer misses, more false positives" />
      </div>
      {!compact && (
        <div className="rounded-xl border border-line bg-sunken p-4 text-[0.95rem] text-ink">
          <p className="font-semibold">Both tests positive, pre-test {pf(pre)}</p>
          <p className="mt-1">
            Multiplying the two LRs (assuming independence): LR {fmtLr(c.lrBothPositiveNaive)} → <strong className="tnum">{pct(naivePost)}</strong>
          </p>
          <p>
            Accounting for the correlation: LR {fmtLr(c.lrBothPositive)} → <strong className="tnum">{pct(truePost)}</strong>
          </p>
          {rho > 0 && (
            <p className="mt-1 text-sm text-ink-2">
              Ignoring dependence overstates the post-test probability by {Math.max(0, Math.round((naivePost - truePost) * 100))} percentage points.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
