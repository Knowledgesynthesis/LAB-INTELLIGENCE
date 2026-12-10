import { CircleCheck, CircleX } from 'lucide-react';
import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { ProbabilityScale } from '@/components/viz/ProbabilityScale';
import { UtilityChart } from '@/components/viz/UtilityChart';
import { lrNegative, lrPositive, postTestProb } from '@/lib/math/probability';
import { bestStrategy, thresholds, type Strategy } from '@/lib/math/threshold';
import { cn } from '@/lib/cn';
import { pct } from '@/lib/format';

const strategyText: Record<Strategy, string> = {
  withhold: 'Neither test nor treat',
  test: 'Test, and treat if positive',
  treat: 'Treat without testing',
};

/** Pauker–Kassirer threshold model with live expected-utility chart and decision verdict. */
export function ThresholdExplorer({ showChart = true }: { showChart?: boolean }) {
  const [benefit, setBenefit] = useState(10);
  const [harm, setHarm] = useState(2);
  const [risk, setRisk] = useState(0.1);
  const [sn, setSn] = useState(0.9);
  const [sp, setSp] = useState(0.85);
  const [pre, setPre] = useState(0.15);
  const inputs = { benefit, harm, testRisk: risk, sensitivity: sn, specificity: sp };
  const t = thresholds(inputs);
  const best = bestStrategy(pre, inputs);
  const afterPos = postTestProb(pre, lrPositive(sn, sp));
  const afterNeg = postTestProb(pre, lrNegative(sn, sp));
  const decide = (p: number) => (p >= t.noTest ? 'treat' : 'not treat');
  const changes = decide(afterPos) !== decide(afterNeg);
  const pf = (v: number) => pct(v, 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label="Benefit of treating disease" value={benefit} onChange={setBenefit} min={1} max={20} step={0.5} format={(v) => v.toFixed(1)} hint="relative units" />
        <Slider label="Harm of treating no disease" value={harm} onChange={setHarm} min={0.5} max={20} step={0.5} format={(v) => v.toFixed(1)} hint="same units" />
        <Slider label="Harm of the test itself" value={risk} onChange={setRisk} min={0} max={2} step={0.05} format={(v) => v.toFixed(2)} hint="risk, cost, delay" />
        <Slider label="Test sensitivity" value={sn} onChange={setSn} min={0.5} max={0.99} step={0.01} format={pf} />
        <Slider label="Test specificity" value={sp} onChange={setSp} min={0.5} max={0.99} step={0.01} format={pf} />
        <Slider label="This patient’s pre-test probability" value={pre} onChange={setPre} min={0.005} max={0.95} step={0.005} format={(v) => pct(v)} />
      </div>
      <ProbabilityScale pre={pre} testThreshold={t.testing} treatThreshold={t.treatment} preLabel="Pre-test" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-card p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-2">Best strategy at {pct(pre)}</p>
          <p className="mt-1 text-xl font-semibold text-ink">{strategyText[best]}</p>
          <p className="mt-1 text-sm text-ink-2">
            {t.testUseful
              ? `Test between ${pct(t.testing)} and ${pct(t.treatment)}. Without a test, treat above ${pct(t.noTest)}.`
              : `This test is never worth its harm here: treat above ${pct(t.noTest)}, otherwise don’t.`}
          </p>
        </div>
        <div className={cn('rounded-xl border p-4', changes ? 'border-good/40 bg-good-soft' : 'border-warn/40 bg-warn-soft')}>
          <p className="flex items-center gap-2 font-semibold text-ink">
            {changes ? <CircleCheck aria-hidden className="size-5 shrink-0 text-good-ink" /> : <CircleX aria-hidden className="size-5 shrink-0 text-warn-ink" />}
            {changes ? 'The result can change management' : 'The result cannot change management'}
          </p>
          <p className="mt-1 text-sm text-ink">
            After a positive: {pct(afterPos)} ({decide(afterPos)}). After a negative: {pct(afterNeg)} ({decide(afterNeg)}).
          </p>
        </div>
      </div>
      {showChart && <UtilityChart inputs={inputs} pre={pre} />}
    </div>
  );
}
