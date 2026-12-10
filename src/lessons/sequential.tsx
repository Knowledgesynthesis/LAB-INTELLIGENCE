import { useState } from 'react';
import { Check, Figure, LabLink, Section, Takeaways } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { Slider } from '@/components/ui/Slider';
import { FaganNomogram } from '@/components/viz/FaganNomogram';
import { CombineExplorer } from '@/components/widgets/CombineExplorer';
import { postTestProb } from '@/lib/math/probability';
import { fmtLr, pct } from '@/lib/format';

function NomogramDemo() {
  const [pre, setPre] = useState(0.2);
  const [lrPos, setLrPos] = useState(6);
  const [lrNeg, setLrNeg] = useState(0.2);
  return (
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1fr)_15rem]">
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
      </div>
    </div>
  );
}

export default function Sequential() {
  return (
    <>
      <p>
        Fagan’s nomogram turns Bayes’ theorem into a ruler: one straight line from pre-test probability through the likelihood ratio lands on the
        post-test probability <Cite ids="fagan1975" />. It also makes the logic of combining tests visible.
      </p>

      <Section id="nomogram" title="Reading the nomogram">
        <p>
          The left axis is pre-test probability (reversed, so low values sit at the top), the middle axis is the likelihood ratio and the right
          axis is post-test probability. The axes are scaled in log-odds, which is why a straight line does the multiplication.
        </p>
        <Figure title="Drag the grey dot (pre-test) or the orange dot (LR)" caption="Orange line: positive result. Blue line: negative result. Both start from the same pre-test probability.">
          <NomogramDemo />
        </Figure>
        <Check id="seq-fagan" />
        <Callout kind="note">
          Notice how the same LR moves probability a lot in the middle of the scale and very little near the extremes. That is why a test is
          most useful when you are genuinely uncertain.
        </Callout>
      </Section>

      <Section id="chaining" title="Chaining results">
        <p>
          After one result, the post-test probability becomes the pre-test probability for the next. In odds: multiply by each LR in turn. Order
          doesn’t matter — but the method assumes the results are <strong>conditionally independent</strong>: among patients with the disease
          (and separately among those without), knowing one result tells you nothing about the other.
        </p>
        <Check id="seq-chain" />
      </Section>

      <Section id="dependence" title="When tests are not independent">
        <p>
          Two markers of the same process — two inflammatory markers, two imaging signs of the same lesion, a symptom and the sign it causes — tend
          to be abnormal together. Their combined evidence is less than the product of their LRs, and naive multiplication manufactures
          false certainty. Prediction rules derived with multivariable models (Wells, HEART) already account for this overlap; stacking extra
          correlated findings on top of them does not.
        </p>
        <Figure title="Two tests, with and without correlation">
          <CombineExplorer />
        </Figure>
        <Check id="seq-dependence" />
      </Section>

      <Section id="series-parallel" title="Series and parallel testing">
        <ul className="bullets">
          <li>
            <strong>Series</strong> — positive only if all tests are positive (e.g. a sensitive screen followed by a specific confirmatory test).
            Specificity rises, sensitivity falls. Good when false positives are costly.
          </li>
          <li>
            <strong>Parallel</strong> — positive if any test is positive (e.g. several tests at once in an emergency). Sensitivity rises,
            specificity falls. Good when a miss is dangerous and time is short.
          </li>
        </ul>
        <Check id="seq-series" />
        <Check id="seq-parallel" />
      </Section>

      <LabLink to="/labs/nomogram" title="Nomogram lab">
        Full-size nomogram with sequential tests and presets from the test library.
      </LabLink>

      <Takeaways
        items={[
          'A straight line on the Fagan nomogram is Bayes’ theorem: pre-test → LR → post-test.',
          'Chaining LRs is valid only for conditionally independent results; correlated tests overstate certainty.',
          'Series testing confirms (specificity up); parallel testing excludes (sensitivity up).',
        ]}
      />
      <SourceList ids={['fagan1975']} />
    </>
  );
}
