import { ArrowRight, CircleCheck, Clock, FlaskConical, Stethoscope } from 'lucide-react';
import { Link } from 'react-router';
import { CasscellsHook } from '@/components/home/CasscellsHook';
import { ButtonLink } from '@/components/ui/Button';
import { Cite } from '@/components/ui/Cite';
import { MorganChart } from '@/components/viz/MorganChart';
import { cases } from '@/data/cases';
import { curriculum } from '@/data/curriculum';
import { labs } from '@/data/labs';
import { useProgress } from '@/stores/progress';
import { usePageTitle } from '@/lib/usePageTitle';

const facts = [
  { value: '23%', label: 'of physicians and students answered the question above correctly', source: 'manrai2014' as const },
  { value: '44.8%', label: 'of indicated tests were not ordered in audits — underuse outnumbers overuse (20.6%)', source: 'zhi2013' as const },
  { value: '795,000', label: 'Americans die or are permanently disabled each year after diagnostic errors', source: 'newmantoker2024' as const },
];

export default function Home() {
  usePageTitle();
  const completed = useProgress((s) => s.completedLessons);
  const caseRecords = useProgress((s) => s.cases);
  const next = curriculum.lessons.find((l) => !completed[l.id]);
  const started = Object.keys(completed).length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="grid grid-cols-1 items-start gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="lg:pt-6">
          <p className="text-sm font-semibold text-accent">Diagnostic reasoning and laboratory stewardship</p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">Know what a test result really means.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-2">
            Twelve interactive lessons, nine labs and seven branching cases on base rates, likelihood ratios, thresholds, cut-offs, spurious results
            and current guideline pathways. Every number is sourced.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {next ? (
              <ButtonLink to={`/learn/${next.id}`}>
                {started ? `Continue: ${next.title}` : 'Start lesson 1'} <ArrowRight aria-hidden className="size-4" />
              </ButtonLink>
            ) : (
              <ButtonLink to="/practice">
                Course complete — practise <ArrowRight aria-hidden className="size-4" />
              </ButtonLink>
            )}
            <ButtonLink to="/labs" variant="secondary">
              Open the labs
            </ButtonLink>
          </div>
        </div>
        <CasscellsHook />
      </section>

      <section aria-labelledby="why-h" className="border-t border-line py-12">
        <h2 id="why-h" className="text-2xl font-semibold tracking-tight text-ink">
          Why this matters
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {facts.map((f) => (
            <div key={f.value} className="rounded-2xl border border-line bg-card p-5">
              <p className="tnum text-3xl font-semibold tracking-tight text-ink">{f.value}</p>
              <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-2">
                {f.label} <Cite ids={f.source} />
              </p>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-line bg-card p-5">
          <p className="text-base font-semibold text-ink">Clinicians’ estimates versus the evidence</p>
          <p className="mb-4 mt-1 text-sm text-ink-2">
            553 practitioners estimated the probability of disease in four common scenarios, before and after a test result{' '}
            <Cite ids="morgan2021" />.
          </p>
          <MorganChart />
        </div>
      </section>

      <section aria-labelledby="course-h" className="border-t border-line py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="course-h" className="text-2xl font-semibold tracking-tight text-ink">
            The course
          </h2>
          <Link to="/learn" className="text-sm font-medium text-accent underline-offset-2 hover:underline">
            All lessons
          </Link>
        </div>
        <ol className="mt-6 grid gap-4 md:grid-cols-2">
          {curriculum.units.map((u) => (
            <li key={u.id} className="rounded-2xl border border-line bg-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-2">Unit {u.id}</p>
              <h3 className="mt-1 text-lg font-semibold text-ink">{u.title}</h3>
              <ul className="mt-3 space-y-1">
                {curriculum.lessons
                  .filter((l) => l.unit === u.id)
                  .map((l) => (
                    <li key={l.id}>
                      <Link to={`/learn/${l.id}`} className="group flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-sunken">
                        {completed[l.id] ? (
                          <CircleCheck aria-label="Completed" className="size-4 shrink-0 text-good-ink" />
                        ) : (
                          <span aria-hidden className="size-4 shrink-0 rounded-full border-2 border-line" />
                        )}
                        <span className="flex-1 text-[0.95rem] text-ink group-hover:text-accent">{l.title}</span>
                        <span className="tnum flex items-center gap-1 text-xs text-ink-2">
                          <Clock aria-hidden className="size-3" />
                          {l.minutes} min
                        </span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="labs-h" className="border-t border-line py-12">
        <h2 id="labs-h" className="text-2xl font-semibold tracking-tight text-ink">
          Labs
        </h2>
        <p className="mt-1 text-ink-2">Tools to explore the ideas with real test data.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {labs.map((l) => (
            <li key={l.id}>
              <Link to={`/labs/${l.id}`} className="group flex h-full gap-3 rounded-2xl border border-line bg-card p-4 hover:border-accent/50">
                <FlaskConical aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
                <span>
                  <span className="block font-semibold text-ink group-hover:text-accent">{l.title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-ink-2">{l.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cases-h" className="border-t border-line py-12">
        <h2 id="cases-h" className="text-2xl font-semibold tracking-tight text-ink">
          Cases
        </h2>
        <p className="mt-1 text-ink-2">Branching scenarios where every order has consequences.</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cases.map((c) => {
            const rec = caseRecords[c.id];
            return (
              <li key={c.id}>
                <Link to={`/cases/${c.id}`} className="group flex h-full gap-3 rounded-2xl border border-line bg-card p-4 hover:border-accent/50">
                  <Stethoscope aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink group-hover:text-accent">{c.title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-ink-2">{c.summary}</span>
                    <span className="tnum mt-2 block text-xs text-ink-2">
                      {c.setting} · {c.minutes} min{rec ? ` · best ${rec.good}/${rec.total}` : ''}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
