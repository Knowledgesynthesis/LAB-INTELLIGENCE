import { useState } from 'react';
import { Check, Figure, Formula, LabLink, Section, Takeaways } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { Slider } from '@/components/ui/Slider';
import { MultiplicityChart } from '@/components/viz/MultiplicityChart';
import { RcvCalculator } from '@/components/widgets/RcvCalculator';
import { RegressionToMean } from '@/components/widgets/RegressionToMean';

function Multiplicity() {
  const [n, setN] = useState(20);
  return (
    <div className="space-y-3">
      <Slider label="Tests in the panel" value={n} onChange={setN} min={1} max={30} step={1} format={(v) => `${v}`} />
      <MultiplicityChart n={n} />
    </div>
  );
}

export default function Variation() {
  return (
    <>
      <p>
        Two questions come up with almost every result: is this value abnormal, and has it changed? Reference intervals answer the first only
        roughly. The second needs a different tool.
      </p>

      <Section id="reference" title="What a reference interval is">
        <p>
          A reference interval is usually the central 95% of results from apparently healthy people. By construction, 1 in 20 healthy people falls
          outside it for any single test. It is not a disease threshold: decision limits such as HbA1c ≥ 6.5% for diabetes or LDL-cholesterol treatment targets come from
          outcome data, not from the spread of results in healthy people.
        </p>
        <Figure title="Chance of at least one “abnormal” result in a healthy person" caption="Assumes independent tests. Real panels are partly correlated, so the true figure is a little lower — but the trend holds.">
          <Multiplicity />
        </Figure>
        <Check id="var-multiplicity" />
      </Section>

      <Section id="rcv" title="Has it really changed?">
        <p>
          Every result wobbles for two reasons: the analyser’s imprecision (analytical variation, CV<sub>A</sub>) and the body’s own day-to-day
          fluctuation (within-subject biological variation, CV<sub>I</sub>). The reference change value (RCV) is the smallest difference between two
          results that is unlikely to be noise <Cite ids="fraser1989" />.
        </p>
        <Formula label="Reference change value">RCV = √2 × Z × √(CV<sub>A</sub>² + CV<sub>I</sub>²) &nbsp;&nbsp; (Z = 1.96 for any change; 1.65 for a change in one stated direction)</Formula>
        <p>
          For analytes with large variation, changes are better treated on a log scale: a rise has to be larger than a fall to be significant{' '}
          <Cite ids="fokkema2006" />. Biological variation figures come from curated databases <Cite ids={['ricos2014', 'eflm']} />.
        </p>
        <Figure title="Reference change value calculator">
          <RcvCalculator />
        </Figure>
        <Check id="var-rcv" />
        <Check id="var-interpret" />
      </Section>

      <Section id="individuality" title="Why “normal” can hide a real change">
        <p>
          For many analytes each person varies far less than the population does. The index of individuality (CV<sub>I</sub> ÷ CV<sub>G</sub>)
          captures this <Cite ids="harris1974" />. When it is below about 0.6, a person can move from the bottom to the top of the reference interval —
          a large, meaningful change — without ever being flagged. Creatinine is the classic example: compare with the patient’s own baseline, not
          only the reference interval.
        </p>
        <Check id="var-ii" />
      </Section>

      <Section id="rtm" title="Regression to the mean">
        <p>
          Select people because a result was extreme, repeat the test, and the average will move back towards normal — with no treatment at all.
          The extreme first value was partly true level and partly bad luck; the bad luck doesn’t repeat.
        </p>
        <Figure title="Simulated: people measured twice, nothing done in between">
          <RegressionToMean />
        </Figure>
        <Callout kind="pitfall">
          Regression to the mean makes uncontrolled “before and after” comparisons look like treatment effects. Confirm an extreme value before acting
          on it, and judge interventions against a control group.
        </Callout>
        <Check id="var-rtm" />
      </Section>

      <LabLink to="/labs/variation" title="Variation lab">
        RCV calculator for 22 analytes, multiple testing and regression to the mean in one place.
      </LabLink>

      <Takeaways
        items={[
          'A reference interval excludes 5% of healthy people by design; large panels guarantee “abnormal” results.',
          'Use the reference change value to decide whether two results really differ.',
          'For low-individuality analytes (creatinine), compare with the patient’s own baseline.',
          'Repeat extreme values before acting — regression to the mean is guaranteed.',
        ]}
      />
      <SourceList ids={['fraser1989', 'fokkema2006', 'harris1974', 'ricos2014', 'eflm']} />
    </>
  );
}
