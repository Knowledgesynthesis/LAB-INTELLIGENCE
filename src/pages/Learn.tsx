import { CircleCheck, Clock } from 'lucide-react';
import { Link } from 'react-router';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { curriculum } from '@/data/curriculum';
import { questionsForLesson } from '@/data/questions';
import { usePageTitle } from '@/lib/usePageTitle';
import { useProgress } from '@/stores/progress';

export default function Learn() {
  usePageTitle('Learn');
  const completed = useProgress((s) => s.completedLessons);
  const answers = useProgress((s) => s.answers);
  const done = curriculum.lessons.filter((l) => completed[l.id]).length;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink">Learn</h1>
          <p className="mt-2 text-ink-2">
            Twelve lessons in four units, {curriculum.lessons.reduce((s, l) => s + l.minutes, 0)} minutes in total. Each mixes short explanations,
            interactive figures and retrieval checks.
          </p>
        </div>
        <ProgressRing value={done / curriculum.lessons.length} size={64} label="Lessons completed" />
      </div>

      <div className="mt-10 space-y-10">
        {curriculum.units.map((u) => (
          <section key={u.id} aria-labelledby={`unit-${u.id}`}>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-2">Unit {u.id}</p>
            <h2 id={`unit-${u.id}`} className="mt-1 text-xl font-semibold text-ink">
              {u.title}
            </h2>
            <p className="mt-1 text-[0.95rem] text-ink-2">{u.blurb}</p>
            <ol className="mt-4 space-y-3">
              {curriculum.lessons
                .filter((l) => l.unit === u.id)
                .map((l) => {
                  const qs = questionsForLesson(l.id);
                  const right = qs.filter((q) => answers[q.id]?.correct).length;
                  const n = curriculum.lessons.indexOf(l) + 1;
                  return (
                    <li key={l.id}>
                      <Link
                        to={`/learn/${l.id}`}
                        className="group flex items-start gap-4 rounded-2xl border border-line bg-card p-4 transition-colors hover:border-accent/50"
                      >
                        <span className="tnum grid size-9 shrink-0 place-items-center rounded-full bg-sunken text-sm font-semibold text-ink-2">
                          {completed[l.id] ? <CircleCheck aria-label="Completed" className="size-5 text-good-ink" /> : n}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-ink group-hover:text-accent">{l.title}</span>
                          <span className="mt-0.5 block text-[0.95rem] leading-relaxed text-ink-2">{l.summary}</span>
                          <span className="tnum mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
                            <span className="inline-flex items-center gap-1">
                              <Clock aria-hidden className="size-3" /> {l.minutes} min
                            </span>
                            <span>
                              {right}/{qs.length} checks correct
                            </span>
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
