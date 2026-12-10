import { Check, Figure, LabLink, Section, Takeaways } from '@/components/lesson/blocks';
import { PatternGrid } from '@/components/lesson/PatternGrid';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { HBars } from '@/components/viz/HBars';
import { errorPatterns } from '@/data/preanalytic';

export default function Preanalytic() {
  const sourceIds = [...new Set(['carraro2007', ...errorPatterns.flatMap((p) => p.sources)])] as Parameters<typeof SourceList>[0]['ids'];
  return (
    <>
      <p>
        A perfectly accurate analyser cannot rescue a bad sample. Before reasoning about probabilities, make sure the number is real — most
        laboratory errors happen before the sample reaches the analyser.
      </p>

      <Section id="where" title="Where errors happen">
        <Figure
          title="Share of 160 errors in 51,746 stat-laboratory analyses"
          caption={
            <>
              Errors confirmed over three months in four departments of a university hospital in Padova, Italy <Cite ids="carraro2007" />.
            </>
          }
        >
          <HBars
            summary="Errors in a stat laboratory: pre-analytical 61.9%, analytical 15.0%, post-analytical 23.1%."
            rows={[
              { label: 'Pre-analytical', sub: 'ordering, identification, collection, transport', value: 61.9 },
              { label: 'Analytical', sub: 'the measurement itself', value: 15.0 },
              { label: 'Post-analytical', sub: 'reporting, transcription, interpretation', value: 23.1 },
            ]}
          />
        </Figure>
        <Check id="pre-proportion" />
      </Section>

      <Section id="signatures" title="Learn the signatures">
        <p>
          Most spurious results leave a recognisable pattern. When a result surprises you, check it against these before acting — and ask the
          laboratory, which can inspect indices, dilute, or re-run on a different platform.
        </p>
        <PatternGrid ids={['haemolysis', 'edta', 'drip', 'delay', 'fist', 'cells', 'pseudona', 'clumps', 'wbit']} />
        <Check id="pre-edta" />
        <Check id="pre-pseudona" />
      </Section>

      <Section id="interference" title="Assay interference">
        <p>
          Immunoassays use antibodies, and anything that interferes with antibody binding can create or hide a signal. Three causes account for
          most surprises.
        </p>
        <PatternGrid ids={['biotin', 'heterophile', 'hook']} />
        <Check id="pre-biotin" />
        <Check id="pre-heterophile" />
        <Check id="pre-hook" />
      </Section>

      <Section id="approach" title="When a result doesn’t fit">
        <ol className="steps">
          <li>
            <strong>Does it fit the patient?</strong> A potassium of 9 mmol/L with a normal ECG in a well person is almost never real.
          </li>
          <li>
            <strong>Does it match a known pattern?</strong> Look at the other results in the same sample.
          </li>
          <li>
            <strong>Call the laboratory.</strong> Haemolysis and lipaemia indices, dilution, blocking reagents and alternative methods are routine
            for them.
          </li>
          <li>
            <strong>Repeat with a clean collection</strong> before acting on an isolated, implausible value.
          </li>
        </ol>
        <Callout kind="pitfall">
          If a dangerous value is plausible — hyperkalaemia in renal failure, for example — treat while you repeat. Suspicion of artefact never
          justifies delaying care for a sick patient.
        </Callout>
      </Section>

      <LabLink to="/labs/preanalytic" title="Pre-analytic detective">
        Twelve real-world patterns. Spot the artefact before you treat the number.
      </LabLink>

      <Takeaways
        items={[
          'About 6 in 10 laboratory errors arise before analysis: identification, collection and handling.',
          'Look at the whole sample: patterns such as high potassium with low calcium and ALP point to artefact.',
          'Biotin, heterophile antibodies and the hook effect can make immunoassays lie in either direction.',
          'Repeat implausible results with a clean sample — but treat plausible danger while you wait.',
        ]}
      />
      <SourceList ids={sourceIds} />
    </>
  );
}
