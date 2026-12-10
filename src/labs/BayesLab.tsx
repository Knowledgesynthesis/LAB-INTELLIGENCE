import { useId, useState } from 'react';
import { Cite } from '@/components/ui/Cite';
import { Segmented } from '@/components/ui/Segmented';
import { Slider } from '@/components/ui/Slider';
import { Stat } from '@/components/ui/Stat';
import { IconArray } from '@/components/viz/IconArray';
import { ProbabilityScale } from '@/components/viz/ProbabilityScale';
import { testById, testLibrary } from '@/data/tests';
import { fmtInt, fmtLr, fmtOdds, lowerFirst, pct } from '@/lib/format';
import { lrNegative, lrPositive, lrStrength, naturalFrequencies, postTestProb, toOdds } from '@/lib/math/probability';

const selectClass =
  'h-11 w-full rounded-lg border border-line bg-card px-3 text-ink focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent';

export default function BayesLab() {
  const id = useId();
  const [testId, setTestId] = useState('radt');
  const preset = testById(testId);
  const [pre, setPre] = useState(preset?.typicalPrevalence ?? 0.3);
  const [sn, setSn] = useState(preset?.sensitivity ?? 0.9);
  const [sp, setSp] = useState(preset?.specificity ?? 0.9);
  const [result, setResult] = useState<'positive' | 'negative'>('positive');

  const choose = (next: string) => {
    setTestId(next);
    const t = testById(next);
    if (t) {
      setPre(t.typicalPrevalence);
      setSn(t.sensitivity);
      setSp(t.specificity);
    }
  };
  const edited = preset && (sn !== preset.sensitivity || sp !== preset.specificity);
  const lr = result === 'positive' ? lrPositive(sn, sp) : lrNegative(sn, sp);
  const post = postTestProb(pre, lr);
  const counts = naturalFrequencies(1000, pre, sn, sp);
  const pos = counts.tp + counts.fp;
  const neg = counts.fn + counts.tn;
  const target = preset ? lowerFirst(preset.target) : 'the condition';

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="space-y-5 rounded-2xl border border-line bg-card p-5 lg:sticky lg:top-20">
        <div>
          <label htmlFor={`${id}-t`} className="text-sm font-medium text-ink">
            Test
          </label>
          <select id={`${id}-t`} value={testId} onChange={(e) => choose(e.target.value)} className={selectClass}>
            {testLibrary.map((t) => (
              <option key={t.id} value={t.id}>
                {t.test} — {t.setting}
              </option>
            ))}
            <option value="custom">Custom test</option>
          </select>
          {preset && (
            <p className="mt-1.5 text-xs text-ink-2">
              {preset.target}. {preset.note} <Cite ids={preset.source} />
              {edited && ' Values edited.'}
            </p>
          )}
        </div>
        <Slider label="Pre-test probability" value={pre} onChange={setPre} min={0.001} max={0.99} log format={(v) => pct(v)} />
        <Slider label="Sensitivity" value={sn} onChange={setSn} min={0.3} max={0.999} step={0.001} format={(v) => pct(v)} />
        <Slider label="Specificity" value={sp} onChange={setSp} min={0.3} max={0.999} step={0.001} format={(v) => pct(v)} />
        <Segmented
          label="Result"
          value={result}
          onChange={setResult}
          options={[
            { value: 'positive', label: 'Positive' },
            { value: 'negative', label: 'Negative' },
          ]}
        />
      </div>

      <div className="min-w-0 space-y-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Before the test" value={pct(pre)} swatch="var(--gray-series)" />
          <Stat label={`LR${result === 'positive' ? '+' : '−'}`} value={fmtLr(lr)} sub={`${lrStrength(lr)} effect`} />
          <Stat
            label={`After a ${result} result`}
            value={pct(post)}
            swatch={result === 'positive' ? 'var(--pos)' : 'var(--neg)'}
            size="lg"
          />
        </div>
        <div className="rounded-2xl border border-line bg-card p-5">
          <ProbabilityScale pre={pre} post={post} postKind={result} />
          <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
            <li className="rounded-xl bg-sunken px-3 py-2">
              <span className="block text-xs text-ink-2">1 · Pre-test odds</span>
              <span className="tnum font-semibold">{fmtOdds(toOdds(pre))}</span>
            </li>
            <li className="rounded-xl bg-sunken px-3 py-2">
              <span className="block text-xs text-ink-2">2 · × LR {fmtLr(lr)}</span>
              <span className="tnum font-semibold">{fmtOdds(toOdds(pre) * lr)}</span>
            </li>
            <li className="rounded-xl bg-sunken px-3 py-2">
              <span className="block text-xs text-ink-2">3 · Post-test probability</span>
              <span className="tnum font-semibold">{pct(post)}</span>
            </li>
          </ol>
        </div>
        <div className="rounded-2xl border border-line bg-card p-5">
          <p className="mb-1 text-sm font-semibold text-ink">1,000 people like this patient</p>
          <p className="mb-4 text-[0.95rem] text-ink-2">
            {result === 'positive' ? (
              <>
                <strong className="tnum text-ink">{fmtInt(pos)}</strong> test positive; <strong className="tnum text-ink">{fmtInt(counts.tp)}</strong> of them have{' '}
                {target}.
              </>
            ) : (
              <>
                <strong className="tnum text-ink">{fmtInt(neg)}</strong> test negative; <strong className="tnum text-ink">{fmtInt(counts.fn)}</strong> of them still
                have {target}.
              </>
            )}
          </p>
          <IconArray counts={counts} highlight={result === 'positive' ? 'positives' : 'negatives'} />
        </div>
      </div>
    </div>
  );
}
