import { Check, Figure, Formula, Frac, Section, Takeaways } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { TableExplorer } from '@/components/widgets/TableExplorer';

export default function Accuracy() {
  return (
    <>
      <p>
        Sensitivity and specificity describe a test in people whose diagnosis is already known. At the bedside you need the reverse — but every
        calculation starts here, so the definitions have to be exact.
      </p>

      <Section id="table" title="The 2×2 table">
        <p>Cross every patient’s test result with the truth (the reference standard) and you get four cells:</p>
        <ul className="bullets">
          <li>
            <strong>True positive (TP)</strong> — disease present, test positive. <strong>False negative (FN)</strong> — disease present, test
            negative.
          </li>
          <li>
            <strong>False positive (FP)</strong> — disease absent, test positive. <strong>True negative (TN)</strong> — disease absent, test
            negative.
          </li>
        </ul>
        <Formula label="Definitions">
          Sensitivity = <Frac n="TP" d="TP + FN" /> &nbsp; Specificity = <Frac n="TN" d="TN + FP" />
          <br />
          PPV = <Frac n="TP" d="TP + FP" /> &nbsp; NPV = <Frac n="TN" d="TN + FN" />
        </Formula>
        <Figure title="Build the table yourself">
          <TableExplorer />
        </Figure>
        <p>
          Notice what happens when you move only the prevalence slider: sensitivity and specificity stay put (in this model), while PPV and NPV
          swing. That is the subject of the next lesson.
        </p>
        <Check id="acc-sens" />
        <Check id="acc-lr" />
      </Section>

      <Section id="snnout" title="SnNOut and SpPIn — useful, but handle with care">
        <p>
          The mnemonics say a negative result on a highly <strong>S</strong>e<strong>n</strong>sitive test rules <strong>out</strong>; a positive
          result on a highly <strong>Sp</strong>ecific test rules <strong>in</strong>. They fail when the other measure is poor, because what
          matters is the likelihood ratio, which uses both <Cite ids="pewsner2004" />.
        </p>
        <Formula>
          LR− = <Frac n="1 − sensitivity" d="specificity" />
        </Formula>
        <p>
          A D-dimer ELISA has sensitivity of about 95% but specificity of only about 40%, giving an LR− of 0.13 <Cite ids="stein2004" /> — a
          moderate shift, not an absolute rule-out. That is why a negative D-dimer excludes pulmonary embolism only when the pre-test probability
          is low or intermediate, never when it is high.
        </p>
        <Check id="acc-snnout" />
      </Section>

      <Section id="bias" title="Where accuracy numbers come from — and how they get inflated">
        <p>Published sensitivity and specificity are estimates from a particular study. Design flaws push them up:</p>
        <ul className="bullets">
          <li>
            <strong>Spectrum bias.</strong> Comparing obvious cases with healthy volunteers separates them easily; real patients sit in the
            overlapping middle <Cite ids="ransohoff1978" />. Case–control designs overestimated the diagnostic odds ratio about threefold
            (relative DOR 3.0) <Cite ids="lijmer1999" />.
          </li>
          <li>
            <strong>Differential verification.</strong> Using a different reference standard for test-positive and test-negative patients
            inflated accuracy (relative DOR 2.2) <Cite ids="lijmer1999" />.
          </li>
          <li>
            <strong>Incorporation bias.</strong> When the test is part of the reference standard, it is partly compared with itself.
          </li>
          <li>
            <strong>Unblinded reading.</strong> Interpreting the reference standard with knowledge of the index test also inflates accuracy.
          </li>
        </ul>
        <p>
          Even well-designed studies differ between settings. Across 23 meta-analyses, sensitivity or specificity shifted by up to 40
          percentage points with prevalence, and specificity tended to be lower where disease was more common <Cite ids="leeflang2013" />. A
          D-dimer’s specificity, for example, falls steadily with age.
        </p>
        <Callout kind="practice" title="Choosing accuracy numbers">
          Prefer estimates from consecutive patients in a setting like yours (same presentation, same level of care), judged against an
          appropriate reference standard applied to everyone.
        </Callout>
        <Check id="acc-spectrum" />
        <Check id="acc-variation" />
      </Section>

      <Takeaways
        items={[
          'Sensitivity and specificity are column measures (patients grouped by true disease status); predictive values are row measures (grouped by result).',
          'SnNOut/SpPIn are shortcuts: check the likelihood ratio and the pre-test probability before ruling anything in or out.',
          'Accuracy is not a fixed property of a test: spectrum, verification and setting all change it. Use numbers from patients like yours.',
        ]}
      />
      <SourceList ids={['pewsner2004', 'stein2004', 'ransohoff1978', 'lijmer1999', 'leeflang2013']} />
    </>
  );
}
