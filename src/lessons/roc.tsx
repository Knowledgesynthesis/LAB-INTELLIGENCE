import { Check, Figure, LabLink, Section, Takeaways } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { RocExplorer } from '@/components/widgets/RocExplorer';

export default function Roc() {
  return (
    <>
      <p>
        Most laboratory tests produce a number, not a yes/no. Someone chooses the cut-off — and every choice trades missed disease against false
        alarms. ROC curves show the whole menu of trade-offs at once.
      </p>

      <Section id="overlap" title="Overlap is the problem">
        <p>
          Results in people with and without the disease overlap. Wherever you draw the line, some people with the disease fall below it (false
          negatives, orange tail) and some without it fall above (false positives, blue tail). Drag the cut-off and watch the operating point
          slide along the ROC curve.
        </p>
        <Figure title="Distributions and the ROC curve">
          <RocExplorer />
        </Figure>
        <Check id="roc-cutoff" />
      </Section>

      <Section id="auc" title="What AUC means — and what it doesn’t">
        <p>
          The area under the ROC curve is the probability that a randomly chosen person with the disease has a more abnormal result than a
          randomly chosen person without it <Cite ids="hanley1982" />. 0.5 is a coin toss; 1.0 is perfect separation.
        </p>
        <ul className="bullets">
          <li>AUC does not depend on prevalence — so it says nothing about the PPV you will see.</li>
          <li>It summarises all cut-offs, including ones nobody would use; two tests with the same AUC can differ where it matters clinically.</li>
          <li>
            It measures ranking (discrimination), not whether predicted risks are right (calibration) <Cite ids="vancalster2019" />.
          </li>
        </ul>
        <p>
          The slope of the ROC curve at any point equals the likelihood ratio of a result at that cut-off: steep near the bottom left (results deep
          in the disease range carry strong evidence), flat near the top right.
        </p>
        <Check id="roc-auc" />
        <Check id="roc-slope" />
      </Section>

      <Section id="cutoffs" title="Choosing cut-offs for decisions">
        <p>
          Youden’s index (maximising sensitivity + specificity) is a statistical convenience; it ignores prevalence and the costs of each error. A
          rule-out test needs a cut-off with very high sensitivity; a rule-in test needs very high specificity. One cut-off rarely does both.
        </p>
        <p>
          High-sensitivity troponin pathways therefore use two: below a very low concentration (with a small change over 1–2 hours) MI is ruled
          out; above a high concentration or with a large change it is ruled in; everyone else is observed and retested{' '}
          <Cite ids="byrne2023" />. Switch the explorer to “Rule-out + rule-in” to see the observe zone.
        </p>
        <Check id="roc-two-cutoffs" />
      </Section>

      <Section id="validation" title="Performance doesn’t always travel">
        <p>
          A widely implemented proprietary sepsis model had an AUC of 0.63 when externally validated in 38,455 hospitalisations; at its alert
          threshold it missed 67% of sepsis cases and had a PPV of 12% <Cite ids="wong2021" />. Its updated version, validated in 227,091 encounters
          across four health systems in 2026, discriminated much better (encounter-level AUROC 0.82–0.92) but PPV remained 0.13–0.26 with a high
          alert burden <Cite ids="wong2026" />.
        </p>
        <Callout kind="pitfall">
          Developer-reported accuracy, single-centre studies and case–control designs all overstate performance. Ask for external validation in a
          population like yours, and look at PPV at the threshold you will actually use.
        </Callout>
        <Check id="roc-esm" />
      </Section>

      <LabLink to="/labs/roc" title="ROC lab">
        Larger, full-screen version with prevalence and predictive values at each cut-off.
      </LabLink>

      <Takeaways
        items={[
          'Moving a cut-off trades sensitivity for specificity; the ROC curve shows every option.',
          'AUC = probability of correct ranking. It ignores prevalence, calibration and which part of the curve you use.',
          'Use different cut-offs for ruling out and ruling in, with an observe zone in between.',
          'Demand external validation before trusting a model’s reported accuracy.',
        ]}
      />
      <SourceList ids={['hanley1982', 'vancalster2019', 'byrne2023', 'wong2021', 'wong2026']} />
    </>
  );
}
