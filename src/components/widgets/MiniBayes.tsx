import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { ProbabilityScale } from '@/components/viz/ProbabilityScale';
import { lrStrength, postTestProb, toOdds } from '@/lib/math/probability';
import { fmtLr, fmtOdds, pct } from '@/lib/format';

/** Pre-test probability × likelihood ratio → post-test probability, showing each step. */
export function MiniBayes({ pre: pre0 = 0.3, lr: lr0 = 5 }: { pre?: number; lr?: number }) {
  const [pre, setPre] = useState(pre0);
  const [lr, setLr] = useState(lr0);
  const post = postTestProb(pre, lr);
  const preOdds = toOdds(pre);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Pre-test probability" value={pre} onChange={setPre} min={0.01} max={0.99} step={0.01} format={(v) => pct(v, 0)} />
        <Slider label="Likelihood ratio" value={lr} onChange={setLr} min={0.01} max={100} log format={fmtLr} hint={`${lrStrength(lr)} effect (Jaeschke 1994)`} />
      </div>
      <ProbabilityScale pre={pre} post={post} postKind={lr >= 1 ? 'positive' : 'negative'} />
      <ol className="grid gap-2 text-sm sm:grid-cols-3">
        <li className="rounded-xl bg-sunken px-3 py-2">
          <span className="block text-xs text-ink-2">1 · Pre-test odds</span>
          <span className="tnum font-semibold">
            {pct(pre, 0)} → {fmtOdds(preOdds)}
          </span>
        </li>
        <li className="rounded-xl bg-sunken px-3 py-2">
          <span className="block text-xs text-ink-2">2 · × LR {fmtLr(lr)}</span>
          <span className="tnum font-semibold">{fmtOdds(preOdds * lr)}</span>
        </li>
        <li className="rounded-xl bg-sunken px-3 py-2">
          <span className="block text-xs text-ink-2">3 · Back to probability</span>
          <span className="tnum font-semibold">{pct(post)}</span>
        </li>
      </ol>
    </div>
  );
}
