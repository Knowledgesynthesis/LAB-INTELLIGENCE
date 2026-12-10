import { Check, Figure, LabLink, Section, Takeaways } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { AlertExplorer } from '@/components/widgets/AlertExplorer';
import { CalibrationDemo } from '@/components/widgets/CalibrationDemo';

export default function DecisionSupport() {
  return (
    <>
      <p>
        An alert, a risk score or an AI model is a diagnostic test applied to everyone, all the time. Everything in this course applies to it —
        and because it runs on every patient, low prevalence and low specificity multiply into hundreds of interruptions a day.
      </p>

      <Section id="burden" title="Alert burden is Bayes at scale">
        <p>
          A widely used proprietary sepsis model was externally validated in 38,455 hospitalisations: at its alert threshold, sensitivity was 33%,
          specificity 83% and PPV 12%. It alerted on 18% of all hospitalisations and still missed two-thirds of sepsis cases{' '}
          <Cite ids="wong2021" />.
        </p>
        <Figure title="Alert explorer">
          <AlertExplorer />
        </Figure>
        <Check id="cds-ppv" />
        <p>
          Its updated version, prospectively validated across four health systems in 2026, discriminated much better (encounter-level AUROC
          0.82–0.92), but with sepsis present in 3.3% of encounters its PPV was still 0.13–0.26 <Cite ids="wong2026" />.
        </p>
        <Check id="cds-v2" />
      </Section>

      <Section id="fatigue" title="Alert fatigue">
        <p>
          When most alerts are false or irrelevant, people learn to dismiss them. In a systematic review of drug-safety alerts in computerised
          order entry, clinicians overrode 49–96% <Cite ids="vandersijs2006" /> — including some that mattered.
        </p>
        <Check id="cds-override" />
      </Section>

      <Section id="calibration" title="Discrimination is not calibration">
        <p>
          AUC measures ranking. Decisions depend on whether a predicted 20% really means 20%. A model can rank patients perfectly and still
          overstate or understate every risk — calibration is the “Achilles heel” of predictive analytics <Cite ids="vancalster2019" />.
        </p>
        <Figure title="Same ranking, wrong risks">
          <CalibrationDemo />
        </Figure>
        <Check id="cds-calibration" />
      </Section>

      <Section id="questions" title="Before you trust a model">
        <ol className="steps">
          <li>
            <strong>Was it validated externally,</strong> in a population and workflow like yours, after deployment rather than only in development?
          </li>
          <li>
            <strong>What are sensitivity, specificity and PPV at the threshold you will use</strong> — not just the AUC?
          </li>
          <li>
            <strong>Is it calibrated</strong> in your population? Case mix and practice change over time (dataset shift).
          </li>
          <li>
            <strong>How many alerts per day,</strong> and who acts on them? What happens to the cases it misses?
          </li>
          <li>
            <strong>Does it fit the five rights:</strong> the right information, to the right person, in the right format, through the right channel,
            at the right time in the workflow <Cite ids="osheroff2012" />?
          </li>
        </ol>
        <Check id="cds-rights" />
        <Callout kind="key">
          An alert is a test. Ask what its PPV will be in your patients, how many interruptions buy one true case, and what you will do
          differently when it fires.
        </Callout>
      </Section>

      <LabLink to="/labs/alerts" title="Alert lab">
        Model any alert, score or AI tool: alerts per day, PPV and missed cases.
      </LabLink>

      <Takeaways
        items={[
          'Alert PPV follows the same rules as any test: at low prevalence, specificity dominates.',
          'Good AUC does not guarantee useful alerts; check PPV and alerts per true case at the operating threshold.',
          'Calibration — whether predicted risks are right — matters as much as discrimination.',
          'Demand external, post-deployment validation and design for the workflow.',
        ]}
      />
      <SourceList ids={['wong2021', 'wong2026', 'vandersijs2006', 'vancalster2019', 'osheroff2012']} />
    </>
  );
}
