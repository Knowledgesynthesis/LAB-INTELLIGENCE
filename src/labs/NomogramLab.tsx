import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { Slider } from '@/components/ui/Slider';
import { FaganNomogram } from '@/components/viz/FaganNomogram';
import { ProbabilityScale } from '@/components/viz/ProbabilityScale';
import { fmtLr, pct } from '@/lib/format';
import { postTestProb } from '@/lib/math/probability';

function Chain() {
  const [pre, setPre] = useState(0.2);
  const [lrs, setLrs] = useState<number[]>([4, 3]);
  const steps = lrs.reduce<number[]>((acc, lr) => [...acc, postTestProb(acc[acc.length - 1], lr)], [pre]);
  const final = steps[steps.length - 1];
  return (
    <div className="space-y-4">
      <Slider label="Starting probability" value={pre} onChange={setPre} min={0.001} max={0.99} log format={(v) => pct(v)} />
      <ol className="space-y-3">
        {lrs.map((lr, i) => (
          <li key={i} className="flex items-end gap-3 rounded-xl bg-sunken p-3">
            <Slider
              className="flex-1"
              label={`Result ${i + 1}: likelihood ratio`}
              value={lr}
              onChange={(v) => setLrs((xs) => xs.map((x, j) => (j === i ? v : x)))}
              min={0.01}
              max={100}
              log
              format={(v) => `${fmtLr(v)} → ${pct(steps[i + 1])}`}
            />
            <button
              type="button"
              onClick={() => setLrs((xs) => xs.filter((_, j) => j !== i))}
              className="grid size-10 shrink-0 place-items-center rounded-lg text-ink-2 hover:bg-card hover:text-ink"
              aria-label={`Remove result ${i + 1}`}
            >
              <X aria-hidden className="size-4" />
            </button>
          </li>
        ))}
      </ol>
      {lrs.length < 4 && (
        <Button variant="secondary" size="sm" onClick={() => setLrs((xs) => [...xs, 2])}>
          <Plus aria-hidden className="size-4" /> Add a result
        </Button>
      )}
      <ProbabilityScale pre={pre} post={final} postKind={final >= pre ? 'positive' : 'negative'} postLabel="After all results" />
      <Callout kind="pitfall">
        Chaining assumes each result adds independent information given disease status. Correlated tests (two inflammatory markers, two imaging
        signs of the same process) overstate the final certainty.
      </Callout>
    </div>
  );
}

export default function NomogramLab() {
  const [pre, setPre] = useState(0.2);
  const [lrPos, setLrPos] = useState(6);
  const [lrNeg, setLrNeg] = useState(0.2);
  return (
    <div className="space-y-8">
      <section className="grid grid-cols-1 items-start gap-6 rounded-2xl border border-line bg-card p-5 md:grid-cols-[minmax(0,1fr)_17rem]">
        <FaganNomogram pre={pre} lrPos={lrPos} lrNeg={lrNeg} onPreChange={setPre} onLrPosChange={setLrPos} />
        <div className="space-y-4">
          <Slider label="Pre-test probability" value={pre} onChange={setPre} min={0.001} max={0.999} log format={(v) => pct(v)} />
          <Slider label="LR of a positive result" value={lrPos} onChange={setLrPos} min={1} max={100} log format={fmtLr} />
          <Slider label="LR of a negative result" value={lrNeg} onChange={setLrNeg} min={0.01} max={1} log format={fmtLr} />
          <dl className="space-y-1 rounded-xl bg-sunken p-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-2">After positive</dt>
              <dd className="tnum font-semibold">{pct(postTestProb(pre, lrPos))}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-2">After negative</dt>
              <dd className="tnum font-semibold">{pct(postTestProb(pre, lrNeg))}</dd>
            </div>
          </dl>
          <p className="text-xs text-ink-2">Drag the handles on the nomogram or use the arrow keys after focusing them.</p>
        </div>
      </section>
      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="mb-3 text-lg font-semibold text-ink">Chain results in sequence</h2>
        <Chain />
      </section>
    </div>
  );
}
