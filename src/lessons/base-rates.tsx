import { Check, Figure, Section, Takeaways } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { FrequencyTree } from '@/components/viz/FrequencyTree';
import { MorganChart } from '@/components/viz/MorganChart';
import { FrequencyExplorer } from '@/components/widgets/FrequencyExplorer';
import { naturalFrequencies } from '@/lib/math/probability';

export default function BaseRates() {
  return (
    <>
      <p>
        A positive result is not a diagnosis. What it means depends on how likely the disease was <em>before</em> the test — and that is exactly
        the number people ignore.
      </p>

      <Section id="puzzle" title="The question most clinicians get wrong">
        <p>Try it before reading on. Don’t calculate precisely — estimate.</p>
        <Check id="br-casscells" />
        <p>
          Picture 1,000 people. One has the disease and tests positive. Of the 999 without it, 5% — about 50 — test positive anyway. A positive
          result puts you among ~51 people, only one of whom is ill.
        </p>
        <Figure title="The same problem as a frequency tree" caption="Sensitivity 100%, false-positive rate 5%, prevalence 1 in 1,000.">
          <FrequencyTree counts={naturalFrequencies(1000, 0.001, 1, 0.95)} emphasize="positive" />
        </Figure>
        <p>
          When this question was put to physicians and students at Harvard teaching hospitals in 1978, 18% answered correctly{' '}
          <Cite ids="casscells1978" />. Repeated in 2014, 23% did; the commonest answer was still 95% <Cite ids="manrai2014" />. The error is
          ignoring the base rate.
        </p>
      </Section>

      <Section id="frequencies" title="Think in people, not percentages">
        <p>
          Conditional probabilities (“P(positive | disease) = 0.9”) hide the base rate. <strong>Natural frequencies</strong> — counts of people
          in a cohort — keep it in view, so the answer becomes counting. Frequency formats improve Bayesian reasoning in doctors, students and
          patients, and visual aids such as icon arrays help further <Cite ids={['gigerenzer1995', 'mcdowell2017']} />.
        </p>
        <Figure
          title="Icon array: who tests positive?"
          caption="Each dot is a person. Orange = has the disease; blue = does not. Solid = tests positive; pale = tests negative. Lower the prevalence and watch false positives (solid blue) swamp true positives."
        >
          <FrequencyExplorer prevalence={0.01} sensitivity={0.9} specificity={0.91} />
        </Figure>
        <Check id="br-mammo" />
        <Callout kind="practice" title="A habit worth building">
          Before interpreting any result, say the sentence: “Out of 100 (or 1,000) patients like this one, about ___ have the disease.” Then
          follow them through the test.
        </Callout>
      </Section>

      <Section id="overestimation" title="Clinicians overestimate base rates — then overreact to results">
        <p>
          In a 2021 survey, 553 US clinicians estimated disease probability before and after common tests. They overestimated pre-test
          probability in every scenario, and their post-test estimates were inflated after <em>both</em> positive and negative results{' '}
          <Cite ids="morgan2021" />. In the abstract version of the 1-in-1,000 problem, the median answer was 95%; the correct answer is about
          2%.
        </p>
        <Figure title="Clinicians’ median estimates versus the evidence (Morgan et al. 2021)">
          <MorganChart />
        </Figure>
        <p>
          A wrong starting point propagates: even flawless Bayesian updating gives a wrong answer if the pre-test probability is inflated. That is
          how a positive urine culture becomes “80% UTI” in a patient whose evidence-based probability is under 9%.
        </p>
        <Check id="br-morgan" />
      </Section>

      <Section id="sources-of-base-rates" title="Where good pre-test estimates come from">
        <ul className="bullets">
          <li>
            <strong>Prevalence in patients like yours</strong> — from studies in the same setting (emergency department, primary care,
            screening), not from case series of proven disease.
          </li>
          <li>
            <strong>Validated clinical prediction rules</strong> (Wells, Geneva, HEART, Centor) that convert findings into calibrated
            probabilities.
          </li>
          <li>
            <strong>Gestalt anchored to data</strong> — start from the setting’s base rate, then adjust for this patient’s features.
          </li>
        </ul>
        <Callout kind="pitfall">
          Memorable cases (the young patient with the missed PE) inflate perceived base rates. Use numbers from cohorts, not anecdotes.
        </Callout>
        <Check id="br-screening" />
        <Check id="br-format" />
      </Section>

      <Takeaways
        items={[
          'When a disease is rare, most positive results are false — even with a good test.',
          'Translate every problem into natural frequencies: of 1,000 people like this, how many have it, and how many of each group test positive?',
          'Clinicians systematically overestimate pre-test probability; anchor estimates to data from comparable patients.',
        ]}
      />
      <SourceList ids={['casscells1978', 'manrai2014', 'morgan2021', 'gigerenzer1995', 'mcdowell2017']} />
    </>
  );
}
