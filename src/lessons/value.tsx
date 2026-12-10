import { Check, Figure, LabLink, Section, Takeaways } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { HBars } from '@/components/viz/HBars';
import { ValueSorter } from '@/components/widgets/ValueSorter';
import { orderItems } from '@/data/orders';

export default function Value() {
  const orderSources = orderItems.flatMap((o) => o.sources);
  return (
    <>
      <p>
        Laboratory stewardship is not about ordering less. It is about ordering what changes care — and not ordering what can only start a
        cascade.
      </p>

      <Section id="both" title="Overuse and underuse">
        <Figure
          title="Mean rate of inappropriate testing across audits, 1997–2012"
          caption={
            <>
              Overuse = tests ordered that did not meet appropriateness criteria; underuse = indicated tests not ordered. Meta-analysis of audit
              studies <Cite ids="zhi2013" />.
            </>
          }
        >
          <HBars
            summary="Mean inappropriate laboratory testing in audits: overuse 20.6%, underuse 44.8%."
            rows={[
              { label: 'Overuse', value: 20.6, note: '95% CI 16.2–24.9%' },
              { label: 'Underuse', value: 44.8, note: '95% CI 33.8–55.8%' },
            ]}
          />
        </Figure>
        <p>
          Underuse matters: diagnostic errors cause an estimated 795,000 deaths or permanent disabilities a year in the US, and five conditions —
          stroke, sepsis, pneumonia, venous thromboembolism and lung cancer — account for 38.7% of them <Cite ids="newmantoker2024" />.
        </p>
        <Check id="val-zhi" />
      </Section>

      <Section id="harms" title="How unnecessary tests harm">
        <ul className="bullets">
          <li>
            <strong>Cascades.</strong> 99.4% of US internists surveyed had seen a cascade after an incidental finding; 86.7% reported harm to
            patients <Cite ids="ganguli2019" />.
          </li>
          <li>
            <strong>Overdiagnosis.</strong> After screening spread in South Korea, thyroid-cancer diagnoses rose 15-fold between 1993 and 2011
            while deaths from thyroid cancer did not change <Cite ids="ahn2014" />.
          </li>
          <li>
            <strong>Blood loss.</strong> In myocardial infarction, every 50 mL of blood drawn raised the risk of moderate-to-severe hospital-acquired
            anaemia by 18% <Cite ids="salisbury2011" />.
          </li>
          <li>
            <strong>Repetition.</strong> Daily “routine” labs in stable inpatients rarely change management; structured guidelines can remove them
            safely <Cite ids="eaton2017" />.
          </li>
        </ul>
        <Check id="val-cascades" />
        <Check id="val-anemia" />
        <Check id="val-lowvalue" />
      </Section>

      <Section id="questions" title="Five questions before you order">
        <ol className="steps">
          <li>
            <strong>How likely is the disease?</strong> Put a number on it — even a rough one.
          </li>
          <li>
            <strong>What will I do if it is positive?</strong>
          </li>
          <li>
            <strong>What will I do if it is negative?</strong> If both answers are the same, the test cannot change management.
          </li>
          <li>
            <strong>Is a repeat informative?</strong> Compare the expected change with the reference change value.
          </li>
          <li>
            <strong>What could go wrong?</strong> False positives, incidental findings, blood loss, delay, cost.
          </li>
        </ol>
        <Check id="val-question" />
      </Section>

      <Section id="drill" title="Drill: worth ordering?">
        <p>Fourteen common orders. Decide quickly, then read why.</p>
        <Figure>
          <ValueSorter />
        </Figure>
        <Callout kind="practice">
          Context decides value. A urine culture is high value at the first antenatal visit and low value in a confused nursing-home resident with
          no urinary symptoms.
        </Callout>
      </Section>

      <LabLink to="/cases" title="Stewardship cases">
        Seven branching cases where every order has consequences.
      </LabLink>

      <Takeaways
        items={[
          'Underuse is about twice as common as overuse in audits: stewardship means the right test, not fewer tests.',
          'False positives start cascades; overdiagnosis and blood loss are real harms.',
          'Before ordering, ask what you will do with each result. If the answers match, don’t order.',
        ]}
      />
      <SourceList ids={['zhi2013', 'newmantoker2024', 'ganguli2019', 'ahn2014', 'salisbury2011', 'eaton2017', 'schein2000', 'chen2015', ...orderSources]} />
    </>
  );
}
