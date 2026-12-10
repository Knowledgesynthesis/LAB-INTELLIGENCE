import { useState } from 'react';
import { Check, Figure, Formula, Frac, LabLink, Section, Takeaways, Worked } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { LrScale } from '@/components/viz/LrScale';
import { MiniBayes } from '@/components/widgets/MiniBayes';
import { ferritinIntervals, testById } from '@/data/tests';
import { cn } from '@/lib/cn';
import { lrNegative, lrPositive, postTestProb } from '@/lib/math/probability';
import { fmtLr, pct } from '@/lib/format';

const lr = (id: string) => {
  const t = testById(id)!;
  return { pos: lrPositive(t.sensitivity, t.specificity), neg: lrNegative(t.sensitivity, t.specificity), t };
};

function FerritinExplorer() {
  const [band, setBand] = useState(1);
  const pre = 0.36;
  return (
    <div>
      <p className="text-sm text-ink-2">Anaemic adults over 65; pre-test probability of iron deficiency 36% (bone-marrow reference standard).</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Ferritin result">
        {ferritinIntervals.map((f, i) => (
          <button
            key={f.range}
            type="button"
            role="radio"
            aria-checked={band === i}
            onClick={() => setBand(i)}
            className={cn('rounded-xl border px-3 py-2 text-left', band === i ? 'border-accent bg-accent-soft' : 'border-line hover:bg-sunken')}
          >
            <span className="block text-sm font-medium text-ink">{f.range}</span>
            <span className="tnum block text-xs text-ink-2">LR {fmtLr(f.lr)}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 rounded-xl bg-sunken px-4 py-3 text-ink">
        Post-test probability: <strong className="tnum">{pct(postTestProb(pre, ferritinIntervals[band].lr))}</strong>
        {band === 1 && ' — evidence for iron deficiency, although a “normal above 15” cut-off would call it normal.'}
      </p>
    </div>
  );
}

export default function LikelihoodRatios() {
  const bnp = lr('bnp');
  const radt = lr('radt');
  const dd = lr('ddimer');
  return (
    <>
      <p>
        A likelihood ratio (LR) tells you how far a result moves the probability of disease. It folds sensitivity and specificity into one number
        and, unlike predictive values, does not depend on prevalence — so you can carry it to your own patient.
      </p>

      <Section id="odds" title="Probability and odds">
        <p>Bayes’ theorem is simplest in odds. Odds compare the chance something is true with the chance it isn’t:</p>
        <Formula>
          odds = <Frac n="p" d="1 − p" /> &nbsp;&nbsp; p = <Frac n="odds" d="1 + odds" />
        </Formula>
        <p>
          10% is odds of 1 : 9; 20% is 1 : 4; 50% is 1 : 1; 80% is 4 : 1. Near zero, odds and probability are almost equal; near 100% they diverge
          sharply.
        </p>
      </Section>

      <Section id="lr" title="Likelihood ratios">
        <Formula label="Definitions">
          LR+ = <Frac n="sensitivity" d="1 − specificity" /> &nbsp;&nbsp; LR− = <Frac n="1 − sensitivity" d="specificity" />
          <br />
          post-test odds = pre-test odds × LR
        </Formula>
        <p>
          An LR is the probability of a result in people <em>with</em> the disease divided by its probability in people <em>without</em> it. LR
          above 1 raises probability; below 1 lowers it; LR 1 changes nothing.
        </p>
        <Figure title="Try it: probability → odds → × LR → probability">
          <MiniBayes pre={0.3} lr={5} />
        </Figure>
        <Worked
          title="pre-test 30%, LR 5"
          steps={['Pre-test odds = 0.30 / 0.70 = 0.43', 'Post-test odds = 0.43 × 5 = 2.14', 'Post-test probability = 2.14 / (1 + 2.14) = 68%']}
          result="68%. LRs multiply odds, never probabilities: 30% × 5 would be 150%."
        />
        <Check id="lr-post-1" />
        <Check id="lr-post-2" />
      </Section>

      <Section id="size" title="How big is big?">
        <p>
          Users’ Guides rules of thumb: LR above 10 or below 0.1 generates large, often conclusive changes; 5–10 and 0.1–0.2 moderate; 2–5 and
          0.2–0.5 small (sometimes important); 1–2 and 0.5–1 rarely important <Cite ids="jaeschke1994" />.
        </p>
        <Figure title="Where real tests fall" caption="Calculated from published sensitivity and specificity; see the Reference section for sources.">
          <LrScale
            markers={[
              { lr: radt.pos, label: 'Rapid strep +' },
              { lr: bnp.pos, label: 'BNP ≥100' },
              { lr: dd.pos, label: 'D-dimer +' },
              { lr: dd.neg, label: 'D-dimer −' },
              { lr: radt.neg, label: 'Rapid strep −' },
            ]}
          />
        </Figure>
        <p>
          A positive D-dimer (LR ≈ {fmtLr(dd.pos)}) barely moves probability — it only tells you to keep investigating. A negative D-dimer (LR ≈{' '}
          {fmtLr(dd.neg)}) and a positive rapid strep test (LR ≈ {fmtLr(radt.pos)}) do real work <Cite ids={['stein2004', 'cohen2016', 'maisel2002']} />.
        </p>
        <Check id="lr-bnp" />
      </Section>

      <Section id="mcgee" title="A bedside shortcut">
        <p>
          For pre-test probabilities between 10% and 90%, McGee showed you can skip the odds: LRs of 2, 5 and 10 raise probability by about 15, 30
          and 45 percentage points; 0.5, 0.2 and 0.1 lower it by the same <Cite ids="mcgee2002" />. (2 × 5 = 10 and 15 + 30 = 45 — easy to
          remember.) Outside 10–90%, do the odds calculation.
        </p>
        <Check id="lr-mcgee" />
      </Section>

      <Section id="intervals" title="Don’t throw information away: interval likelihood ratios">
        <p>
          Dichotomising a continuous result (“normal / abnormal”) discards information. A ferritin of 8 µg/L and one of 30 µg/L are both
          “consistent with iron deficiency” to different degrees, and a value just above a cut-off is not the same as a very high one. Interval LRs
          keep that gradient <Cite ids="guyatt1990" />.
        </p>
        <Figure title="Ferritin and iron deficiency in older adults (Guyatt et al. 1990)">
          <FerritinExplorer />
        </Figure>
        <Check id="lr-ferritin" />
        <Check id="lr-ferritin-post" />
        <Callout kind="pitfall">
          Likelihood ratios still come from a particular population. Ferritin rises with inflammation, so these LRs apply to the population studied
          — anaemic older adults — not to every patient.
        </Callout>
      </Section>

      <LabLink to="/labs/bayes" title="Bayes updater lab">
        Plug in any test from the library, flip between positive and negative results, and see the icon array, 2×2 table and arithmetic together.
      </LabLink>

      <Takeaways
        items={[
          'Post-test odds = pre-test odds × LR. Convert to odds, multiply, convert back.',
          'LR > 10 or < 0.1 is large; 2–5 or 0.2–0.5 is small. A “positive” test with LR 1.5 is barely information.',
          'McGee: LR 2, 5, 10 ≈ +15, +30, +45 points (and 0.5, 0.2, 0.1 the reverse) for pre-test 10–90%.',
          'Use interval LRs for continuous results whenever they are available.',
        ]}
      />
      <SourceList ids={['jaeschke1994', 'mcgee2002', 'guyatt1990', 'maisel2002', 'cohen2016', 'stein2004']} />
    </>
  );
}
