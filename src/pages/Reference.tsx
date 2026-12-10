import { Search } from 'lucide-react';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { Cite, SourceList } from '@/components/ui/Cite';
import { biovar } from '@/data/biovar';
import { glossary } from '@/data/glossary';
import { sources, type SourceId } from '@/data/sources';
import { ferritinIntervals, testLibrary } from '@/data/tests';
import { fmtLr, fmtNum, lowerFirst, pct } from '@/lib/format';
import { lrNegative, lrPositive } from '@/lib/math/probability';
import { indexOfIndividuality, rcv } from '@/lib/math/variation';
import { usePageTitle } from '@/lib/usePageTitle';
import { ScrollX } from '@/components/ui/ScrollX';

const formulas: Array<{ name: string; expr: ReactNode; note?: string }> = [
  { name: 'Sensitivity', expr: 'TP ÷ (TP + FN)', note: 'Positive in disease' },
  { name: 'Specificity', expr: 'TN ÷ (TN + FP)', note: 'Negative without disease' },
  { name: 'Positive predictive value', expr: 'TP ÷ (TP + FP)', note: 'Rises with prevalence' },
  { name: 'Negative predictive value', expr: 'TN ÷ (TN + FN)', note: 'Falls as prevalence rises' },
  { name: 'Positive likelihood ratio', expr: 'Sensitivity ÷ (1 − specificity)' },
  { name: 'Negative likelihood ratio', expr: '(1 − sensitivity) ÷ specificity' },
  { name: 'Odds from probability', expr: 'p ÷ (1 − p)' },
  { name: 'Probability from odds', expr: 'odds ÷ (1 + odds)' },
  { name: 'Post-test odds', expr: 'Pre-test odds × LR', note: 'Chain LRs only for independent results' },
  { name: 'McGee shortcut', expr: 'Δ probability ≈ 19.5 × ln(LR) points', note: 'Valid for pre-test 10–90%' },
  { name: 'Treatment threshold', expr: 'Harm ÷ (harm + benefit)', note: 'Pauker & Kassirer' },
  { name: 'Reference change value', expr: '√2 × Z × √(CVA² + CVI²)', note: 'Z = 1.96 two-sided, 1.65 one-sided' },
  { name: 'At least one “abnormal” result', expr: '1 − 0.95ⁿ', note: 'n independent tests, 95% intervals' },
  { name: 'Youden index', expr: 'Sensitivity + specificity − 1' },
];

const lrGuide = [
  { range: '> 10', effect: 'Large, often conclusive increase', shift: '≥ +45 points' },
  { range: '5 – 10', effect: 'Moderate increase', shift: '+30 to +45' },
  { range: '2 – 5', effect: 'Small increase', shift: '+15 to +30' },
  { range: '0.5 – 2', effect: 'Rarely important', shift: '−15 to +15' },
  { range: '0.2 – 0.5', effect: 'Small decrease', shift: '−15 to −30' },
  { range: '0.1 – 0.2', effect: 'Moderate decrease', shift: '−30 to −45' },
  { range: '< 0.1', effect: 'Large, often conclusive decrease', shift: '≤ −45 points' },
];

function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 text-2xl font-semibold tracking-tight text-ink">
      {children}
    </h2>
  );
}

function Table({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <ScrollX label={caption} className="mt-4 rounded-2xl border border-line bg-card">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </ScrollX>
  );
}

const th = 'border-b border-line px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-ink-2';
const td = 'border-b border-line px-4 py-2.5 text-ink';

function Glossary() {
  const id = useId();
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const list = glossary
    .filter((t) => !needle || t.term.toLowerCase().includes(needle) || t.definition.toLowerCase().includes(needle))
    .sort((a, b) => a.term.localeCompare(b.term));
  return (
    <>
      <div className="relative mt-4 max-w-md">
        <label htmlFor={id} className="sr-only">
          Search the glossary
        </label>
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-2" />
        <input
          id={id}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search terms"
          className="h-11 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-ink focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent"
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {list.length} terms shown
      </p>
      <dl className="mt-4 grid gap-3 md:grid-cols-2">
        {list.map((t) => (
          <div key={t.term} className="rounded-xl border border-line bg-card p-4">
            <dt className="font-semibold text-ink">{t.term}</dt>
            <dd className="mt-1 text-[0.95rem] leading-relaxed text-ink-2">
              {t.definition}{' '}
              {t.lesson && (
                <Link to={`/learn/${t.lesson}`} className="whitespace-nowrap font-medium text-accent hover:underline">
                  Lesson →
                </Link>
              )}
            </dd>
          </div>
        ))}
        {list.length === 0 && <p className="text-ink-2">No matching terms.</p>}
      </dl>
    </>
  );
}

export default function Reference() {
  usePageTitle('Reference');
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    el?.scrollIntoView();
  }, [hash]);
  const allSources = (Object.keys(sources) as SourceId[]).sort((a, b) => sources[a].short.localeCompare(sources[b].short));
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Reference</h1>
      <p className="mt-2 max-w-2xl text-ink-2">Formulas, published test accuracy, biological variation, glossary and every source used in the course.</p>
      <nav aria-label="On this page" className="mt-5 flex flex-wrap gap-2 text-sm">
        {[
          ['formulas', 'Formulas'],
          ['lr-guide', 'Likelihood ratios'],
          ['tests', 'Test accuracy'],
          ['biovar', 'Biological variation'],
          ['glossary', 'Glossary'],
          ['sources', 'Sources'],
        ].map(([id, label]) => (
          <a key={id} href={`#${id}`} className="plain inline-flex min-h-9 items-center rounded-full border border-line bg-card px-3 text-ink-2 hover:text-ink">
            {label}
          </a>
        ))}
      </nav>

      <section className="mt-10" aria-labelledby="formulas">
        <H2 id="formulas">Formulas</H2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {formulas.map((f) => (
            <div key={f.name} className="rounded-xl border border-line bg-card p-4">
              <dt className="text-sm font-semibold text-ink">{f.name}</dt>
              <dd className="tnum mt-1 font-mono text-[0.95rem] text-ink">{f.expr}</dd>
              {f.note && <dd className="mt-1 text-xs text-ink-2">{f.note}</dd>}
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12" aria-labelledby="lr-guide">
        <H2 id="lr-guide">Interpreting likelihood ratios</H2>
        <p className="mt-2 text-ink-2">
          Categories from <Cite ids="jaeschke1994" />; approximate change in probability for pre-test probabilities of 10–90% from{' '}
          <Cite ids="mcgee2002" />.
        </p>
        <Table caption="Likelihood ratio interpretation">
          <thead>
            <tr>
              <th scope="col" className={th}>
                LR
              </th>
              <th scope="col" className={th}>
                Effect on probability
              </th>
              <th scope="col" className={th}>
                Approximate change
              </th>
            </tr>
          </thead>
          <tbody>
            {lrGuide.map((r) => (
              <tr key={r.range}>
                <td className={`${td} tnum font-semibold`}>{r.range}</td>
                <td className={td}>{r.effect}</td>
                <td className={`${td} tnum`}>{r.shift}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section className="mt-12" aria-labelledby="tests">
        <H2 id="tests">Published test accuracy</H2>
        <p className="mt-2 text-ink-2">Point estimates from systematic reviews and key studies. Accuracy varies with setting and spectrum; LRs are calculated from sensitivity and specificity.</p>
        <Table caption="Test accuracy">
          <thead>
            <tr>
              <th scope="col" className={th}>
                Test and setting
              </th>
              <th scope="col" className={`${th} text-right`}>
                Sens.
              </th>
              <th scope="col" className={`${th} text-right`}>
                Spec.
              </th>
              <th scope="col" className={`${th} text-right`}>
                LR+
              </th>
              <th scope="col" className={`${th} text-right`}>
                LR−
              </th>
              <th scope="col" className={th}>
                Source
              </th>
            </tr>
          </thead>
          <tbody>
            {testLibrary.map((t) => (
              <tr key={t.id}>
                <td className={td}>
                  <span className="font-medium">{t.test}</span>
                  <span className="block text-xs text-ink-2">
                    {t.target}; {lowerFirst(t.setting)}
                  </span>
                </td>
                <td className={`${td} tnum text-right`}>{pct(t.sensitivity)}</td>
                <td className={`${td} tnum text-right`}>{pct(t.specificity)}</td>
                <td className={`${td} tnum text-right`}>{fmtLr(lrPositive(t.sensitivity, t.specificity))}</td>
                <td className={`${td} tnum text-right`}>{fmtLr(lrNegative(t.sensitivity, t.specificity))}</td>
                <td className={td}>
                  <Cite ids={t.source} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        <h3 className="mt-8 text-lg font-semibold text-ink">Interval likelihood ratios: ferritin for iron deficiency</h3>
        <p className="mt-1 text-sm text-ink-2">
          Anaemic adults over 65, bone-marrow reference standard <Cite ids="guyatt1990" />.
        </p>
        <Table caption="Ferritin interval likelihood ratios">
          <thead>
            <tr>
              <th scope="col" className={th}>
                Ferritin
              </th>
              <th scope="col" className={`${th} text-right`}>
                Likelihood ratio
              </th>
            </tr>
          </thead>
          <tbody>
            {ferritinIntervals.map((f) => (
              <tr key={f.range}>
                <td className={`${td} tnum`}>{f.range}</td>
                <td className={`${td} tnum text-right font-semibold`}>{fmtLr(f.lr)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section className="mt-12" aria-labelledby="biovar">
        <H2 id="biovar">Biological variation</H2>
        <p className="mt-2 text-ink-2">
          Within-subject (CVI) and between-subject (CVG) variation <Cite ids={['ricos2014', 'eflm']} />. RCV assumes an analytical CV of half the CVI
          (desirable imprecision); substitute your laboratory’s value.
        </p>
        <Table caption="Biological variation and reference change values">
          <thead>
            <tr>
              <th scope="col" className={th}>
                Analyte
              </th>
              <th scope="col" className={`${th} text-right`}>
                CVI %
              </th>
              <th scope="col" className={`${th} text-right`}>
                CVG %
              </th>
              <th scope="col" className={`${th} text-right`}>
                Index of individuality
              </th>
              <th scope="col" className={`${th} text-right`}>
                RCV %
              </th>
            </tr>
          </thead>
          <tbody>
            {biovar.map((b) => (
              <tr key={b.id}>
                <td className={td}>{b.analyte}</td>
                <td className={`${td} tnum text-right`}>{fmtNum(b.cvi)}</td>
                <td className={`${td} tnum text-right`}>{fmtNum(b.cvg)}</td>
                <td className={`${td} tnum text-right`}>{fmtNum(indexOfIndividuality(b.cvi, b.cvg), 2)}</td>
                <td className={`${td} tnum text-right font-semibold`}>±{fmtNum(rcv(b.cvi / 2, b.cvi))}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section className="mt-12" aria-labelledby="glossary">
        <H2 id="glossary">Glossary</H2>
        <Glossary />
      </section>

      <section className="mt-12" aria-labelledby="sources">
        <H2 id="sources">Sources</H2>
        <p className="mt-2 text-ink-2">
          {allSources.length} references. PubMed identifiers and DOIs were checked against PubMed in December 2026.
        </p>
        <SourceList ids={allSources} title="All references" />
      </section>
    </div>
  );
}
