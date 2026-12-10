import { CircleCheck, Clock, Stethoscope } from 'lucide-react';
import { Link } from 'react-router';
import { cases } from '@/data/cases';
import { lessonById } from '@/data/curriculum';
import { usePageTitle } from '@/lib/usePageTitle';
import { useProgress } from '@/stores/progress';

export default function Cases() {
  usePageTitle('Cases');
  const records = useProgress((s) => s.cases);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Cases</h1>
      <p className="mt-2 max-w-2xl text-ink-2">
        Branching scenarios built on current guidelines. Each decision is rated best, acceptable, low value or harmful, with the evidence behind it.
      </p>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {cases.map((c) => {
          const rec = records[c.id];
          return (
            <li key={c.id}>
              <Link to={`/cases/${c.id}`} className="group flex h-full flex-col rounded-2xl border border-line bg-card p-5 transition-colors hover:border-accent/50">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-2">
                  <Stethoscope aria-hidden className="size-4 text-accent" />
                  {c.setting}
                </span>
                <span className="mt-2 text-lg font-semibold text-ink group-hover:text-accent">{c.title}</span>
                <span className="mt-1 flex-1 text-[0.95rem] leading-relaxed text-ink-2">{c.summary}</span>
                <span className="tnum mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-2">
                  <span className="inline-flex items-center gap-1">
                    <Clock aria-hidden className="size-3" /> {c.minutes} min
                  </span>
                  <span>Lessons: {c.lessons.map((l) => lessonById(l)?.title).join(' · ')}</span>
                  {rec && (
                    <span className="inline-flex items-center gap-1 font-medium text-ink">
                      <CircleCheck aria-hidden className="size-3.5 text-good-ink" /> Best run {rec.good}/{rec.total} good decisions
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
