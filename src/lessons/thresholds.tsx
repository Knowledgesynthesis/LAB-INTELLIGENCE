import { Check, Figure, Formula, Frac, LabLink, Section, Takeaways } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { ThresholdExplorer } from '@/components/widgets/ThresholdExplorer';

export default function Thresholds() {
  return (
    <>
      <p>
        Probabilities matter only because they lead to decisions. Pauker and Kassirer’s threshold model links the two and answers the question
        behind every order: <em>could this result change what I do?</em> <Cite ids="pauker1980" />
      </p>

      <Section id="treatment-threshold" title="The treatment threshold">
        <p>
          Treating someone who has the disease brings a net benefit (B). Treating someone who doesn’t brings net harm (H). Treatment is worth it
          when the expected benefit outweighs the expected harm, which happens above:
        </p>
        <Formula>
          treatment threshold = <Frac n="H" d="H + B" />
        </Formula>
        <p>
          Safe, effective treatments (oral antibiotics for a likely bacterial infection) have low thresholds. Risky ones (anticoagulation,
          thrombolysis, surgery) have high thresholds — you need more certainty before acting.
        </p>
        <Check id="th-formula" />
      </Section>

      <Section id="three-zones" title="Three zones: don’t test, test, treat">
        <p>A test with its own risk and imperfect accuracy splits the probability line into three zones:</p>
        <ul className="bullets">
          <li>
            <strong>Below the testing threshold</strong>, even a positive result would not justify treatment (or false positives cost more than
            true positives gain): don’t test, don’t treat.
          </li>
          <li>
            <strong>Between the thresholds</strong>, the result can change management: test.
          </li>
          <li>
            <strong>Above the treatment threshold</strong>, even a negative result would leave the probability high enough to treat: treat
            without testing (for this decision).
          </li>
        </ul>
        <Figure title="Threshold explorer" caption="Where the lines cross are the thresholds. Raise the test’s harm or lower its accuracy and watch the testing zone shrink — sometimes to nothing.">
          <ThresholdExplorer />
        </Figure>
        <Check id="th-above" />
        <Check id="th-why" />
      </Section>

      <Section id="rule-out-tools" title="Rule-out tools have a home range">
        <p>
          Decision tools are designed for a probability range. The PERC rule was derived to find patients whose probability of PE is below the
          testing threshold — estimated at 1.8% in its derivation and 1.4% in a later decision analysis <Cite ids={['kline2004', 'lessler2010']} />.
          It is only valid when gestalt is already low (under 15%); in that group, the PROPER trial showed a PERC strategy was safe and reduced CT
          use from 23% to 13% <Cite ids="freund2018" />. Used in higher-risk patients, it misses PE.
        </p>
        <p>
          The same logic places the D-dimer: useful at low or intermediate probability, but at high probability (above 50%) a negative D-dimer
          cannot bring the probability below the testing threshold, so the 2026 AHA/ACC guideline sends those patients straight to imaging{' '}
          <Cite ids="creager2026" />.
        </p>
        <Check id="th-perc" />
        <Callout kind="practice" title="Before you order">
          State your pre-test probability, then ask: where would a positive result take me? A negative one? If both answers lead to the same
          action, the test cannot help with this decision.
        </Callout>
      </Section>

      <LabLink to="/labs/thresholds" title="Threshold lab">
        Explore how test risk and accuracy reshape the zones, with the expected-utility curves behind them.
      </LabLink>

      <Takeaways
        items={[
          'Treatment threshold = H / (H + B): the more dangerous the treatment relative to its benefit, the more certainty you need.',
          'Test only between the testing and treatment thresholds — where a result can move you across a decision line.',
          'Rule-out tools (PERC, D-dimer) work only inside the probability range they were built for.',
        ]}
      />
      <SourceList ids={['pauker1980', 'kline2004', 'lessler2010', 'freund2018', 'creager2026']} />
    </>
  );
}
