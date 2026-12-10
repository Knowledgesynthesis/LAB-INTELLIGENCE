import { Check, Figure, LabLink, Section, Takeaways } from '@/components/lesson/blocks';
import { Callout } from '@/components/ui/Callout';
import { Cite, SourceList } from '@/components/ui/Cite';
import { PePathway } from '@/components/widgets/PePathway';
import { TroponinPathway } from '@/components/widgets/TroponinPathway';

export default function Pathways() {
  return (
    <>
      <p>
        Pathways package the ideas of this course — pre-test probability, likelihood ratios, thresholds — into steps that work at 3 a.m. These are
        the current, evidence-based versions for six common questions. Local protocols may differ in detail; the logic does not.
      </p>

      <Section id="chest-pain" title="Acute chest pain: high-sensitivity troponin">
        <p>
          Rapid algorithms use two ideas: a very low first value rules out myocardial infarction when symptoms began long enough ago, and a small
          change over one or two hours confirms stability <Cite ids={['byrne2023', 'rao2025']} />. US guidelines endorse validated clinical
          decision pathways built on the same principle, such as the HEART pathway (HEART score plus troponin at 0 and 3 hours){' '}
          <Cite ids={['gulati2021', 'mahler2015']} />.
        </p>
        <Figure title="ESC 0/1-hour algorithm">
          <TroponinPathway />
        </Figure>
        <p>
          A single hs-cTnT below the limit of detection with a non-ischaemic ECG classified 30.6% of patients as low risk, with 98.7% sensitivity
          for myocardial infarction across 9,241 patients <Cite ids="pickering2017" />.
        </p>
        <Check id="pw-troponin" />
      </Section>

      <Section id="pe" title="Suspected pulmonary embolism">
        <p>
          The 2026 multisociety guideline starts with clinical probability <Cite ids="creager2026" />. Below 15%, the eight PERC criteria can end
          the work-up <Cite ids={['kline2004', 'freund2018']} />. Otherwise, at low or intermediate probability a D-dimer with a{' '}
          probability-adapted threshold (YEARS) or an age-adjusted threshold decides who needs imaging{' '}
          <Cite ids={['vanderhulle2017', 'righini2014']} />. High probability goes straight to imaging.
        </p>
        <Figure title="PE pathway, step by step">
          <PePathway />
        </Figure>
        <Callout kind="note">
          In pregnancy, the pregnancy-adapted YEARS algorithm avoided CT in 39% of women, with one DVT (0.21%) during follow-up{' '}
          <Cite ids="vanderpol2019" />.
        </Callout>
        <Check id="pw-perc-ocp" />
        <Check id="pw-years" />
        <Check id="pw-ageadj" />
      </Section>

      <Section id="sepsis" title="Sepsis: what the 2026 guideline says about tests">
        <ul className="bullets">
          <li>Screen with NEWS, NEWS2, MEWS or SIRS rather than qSOFA as a single screening tool.</li>
          <li>Sepsis is a clinical diagnosis: no single biomarker rules it in or out.</li>
          <li>Decide whether to start antimicrobials on clinical evaluation; procalcitonin plus clinical evaluation can help decide when to stop.</li>
          <li>Take blood cultures as soon as possible, ideally before antimicrobials. Measure lactate and repeat it to guide resuscitation.</li>
          <li>
            Shock or probable sepsis: antimicrobials immediately, ideally within an hour. Possible sepsis without shock: rapid investigation, and
            antimicrobials within 3 hours if concern persists.
          </li>
        </ul>
        <p className="text-sm text-ink-2">
          Surviving Sepsis Campaign 2026 <Cite ids="prescott2026" />.
        </p>
        <p>
          Blood cultures are low yield when bacteraemia is unlikely — uncomplicated cellulitis, cystitis or non-severe community-acquired
          pneumonia (pre-test probability below 10%) — and essential when it is likely, as in endovascular infection <Cite ids="fabre2020" />.
        </p>
        <Check id="pw-pct" />
      </Section>

      <Section id="urine" title="Urine: don’t screen what you won’t treat">
        <p>
          Asymptomatic bacteriuria should be screened for and treated only in pregnancy and before urological procedures that breach the mucosa.
          In older adults with delirium or falls but no urinary symptoms or systemic signs, look for other causes and observe rather than treat{' '}
          <Cite ids="nicolle2019" />.
        </p>
        <Check id="pw-asb" />
      </Section>

      <Section id="cdiff" title="C. difficile: test the right stool">
        <p>
          Test only unexplained, new-onset diarrhoea (three or more unformed stools in 24 hours) in patients not taking laxatives{' '}
          <Cite ids="mcdonald2018" />. Molecular tests detect colonisation: PCR-positive, toxin-negative patients had outcomes similar to
          PCR-negative patients <Cite ids="polage2015" />.
        </p>
        <Check id="pw-cdiff" />
      </Section>

      <Section id="thyroid" title="Thyroid: TSH first, and know when not to treat">
        <p>
          TSH is the first test for suspected primary thyroid disease <Cite ids="garber2012" />. For most adults with subclinical hypothyroidism
          (raised TSH, normal free T4), a BMJ Rapid Recommendation advises against thyroid hormones <Cite ids="bekkering2019" />; in adults aged 65
          or more, levothyroxine did not improve symptoms or tiredness <Cite ids="stott2017" />. Exceptions include TSH above 20 mIU/L and women
          trying to conceive.
        </p>
        <Check id="pw-tsh" />
      </Section>

      <Section id="adrenal" title="Adrenal incidentaloma">
        <p>
          A homogeneous mass of 10 Hounsfield units or less on unenhanced CT is benign: no further imaging is needed, whatever its size, and
          metanephrines are unnecessary. Every patient needs a 1-mg overnight dexamethasone suppression test for cortisol excess{' '}
          <Cite ids="fassnacht2023" />.
        </p>
      </Section>

      <LabLink to="/cases" title="Play the pathways">
        Chest pain, PE, sepsis, urine, C. difficile, thyroid and adrenal cases with branching decisions.
      </LabLink>

      <Takeaways
        items={[
          'Chest pain: a very low hs-troponin (symptoms >3 h) or a low value with no 1–2 h change rules out MI.',
          'PE: gestalt → PERC if <15% → D-dimer with an adapted threshold → imaging. High probability: image directly.',
          'Sepsis: diagnose clinically, culture early, use procalcitonin to stop antimicrobials rather than to start them.',
          'Don’t send urine cultures or C. difficile tests without symptoms; start thyroid testing with TSH.',
        ]}
      />
      <SourceList
        ids={[
          'byrne2023',
          'rao2025',
          'gulati2021',
          'mahler2015',
          'pickering2017',
          'creager2026',
          'kline2004',
          'freund2018',
          'vanderhulle2017',
          'righini2014',
          'vanderpol2019',
          'prescott2026',
          'fabre2020',
          'nicolle2019',
          'mcdonald2018',
          'polage2015',
          'garber2012',
          'bekkering2019',
          'stott2017',
          'fassnacht2023',
        ]}
      />
    </>
  );
}
