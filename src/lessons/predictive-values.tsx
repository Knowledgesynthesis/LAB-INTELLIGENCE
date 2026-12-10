import { Check, Figure, Section, Takeaways, Worked } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { PredictiveExplorer } from '@/components/widgets/PredictiveExplorer';
import { npv, ppv } from '@/lib/math/probability';
import { pct } from '@/lib/format';

export default function PredictiveValues() {
  return (
    <>
      <p>
        PPV and NPV answer the clinician’s question — “given this result, how likely is the disease?” — but unlike sensitivity and specificity
        they belong to a <em>population</em>, not to a test. Change who you test and they change.
      </p>

      <Section id="curve" title="Prevalence moves predictive values">
        <p>
          Drag across the chart to change prevalence. With rare disease, PPV collapses because false positives come from the huge disease-free
          group. With common disease, NPV erodes because missed cases pile up among the negatives.
        </p>
        <Figure title="Predictive values across prevalence">
          <PredictiveExplorer initial="covid-ag-asympt" />
        </Figure>
        <Check id="pv-direction" />
      </Section>

      <Section id="settings" title="Same test, two settings">
        <p>
          A rapid antigen test for group A streptococcus has sensitivity about 86% and specificity about 95% in children with sore throat{' '}
          <Cite ids="cohen2016" />. Group A strep causes a larger share of sore throats in children (around 30%) than in adults (commonly 5–15%).
        </p>
        <Worked
          title="rapid strep test"
          steps={[
            <>Children, prevalence 30%: PPV {pct(ppv(0.3, 0.86, 0.95))}, NPV {pct(npv(0.3, 0.86, 0.95))} — about 6 in 100 negatives are missed infections.</>,
            <>Adults, prevalence 10%: PPV {pct(ppv(0.1, 0.86, 0.95))}, NPV {pct(npv(0.1, 0.86, 0.95))} — about 1–2 in 100 negatives are missed.</>,
          ]}
          result="Same test, different decisions: IDSA advises a back-up throat culture after a negative rapid test in children and adolescents, but not routinely in adults."
        />
        <p>
          <Cite ids="shulman2012" />
        </p>
        <Check id="pv-radt-ppv" />
        <Check id="pv-radt-npv" />
      </Section>

      <Section id="screening" title="Screening versus diagnosis">
        <p>
          SARS-CoV-2 rapid antigen tests are a natural experiment. In symptomatic people, sensitivity averaged 73% and specificity 99.1%; in
          asymptomatic people, sensitivity was only 54.7% while specificity was 99.7% <Cite ids="dinnes2022" />. At 20% prevalence in symptomatic
          people, a positive is {pct(ppv(0.2, 0.73, 0.991))} reliable. In low-prevalence screening, a positive can be close to a coin flip.
        </p>
        <Check id="pv-antigen" />
        <Callout kind="practice" title="Rule of thumb">
          <p>Low prevalence → confirm positives before acting on them. High prevalence → don’t trust negatives to rule out; repeat or confirm.</p>
        </Callout>
        <Check id="pv-rare" />
      </Section>

      <Takeaways
        items={[
          'PPV rises and NPV falls as prevalence rises — the test has not changed, the population has.',
          'Accuracy figures from symptomatic patients do not transfer to screening (and vice versa).',
          'Decide in advance which results need confirmation in your setting.',
        ]}
      />
      <SourceList ids={['cohen2016', 'shulman2012', 'dinnes2022']} />
    </>
  );
}
