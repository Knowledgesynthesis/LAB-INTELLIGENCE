import { ArrowLeft, ArrowRight, CircleCheck, Clock, Target } from 'lucide-react';
import { Suspense } from 'react';
import { Link, useParams } from 'react-router';
import { Button, ButtonLink } from '@/components/ui/Button';
import { curriculum, lessonById, lessonNeighbors } from '@/data/curriculum';
import { labById } from '@/data/labs';
import { lessonComponents } from '@/lessons';
import { usePageTitle } from '@/lib/usePageTitle';
import { useProgress } from '@/stores/progress';
import NotFound from './NotFound';

function LessonFallback() {
  return (
    <div className="grid min-h-[30vh] place-items-center" role="status">
      <span className="size-6 animate-spin rounded-full border-2 border-line border-t-accent" />
      <span className="sr-only">Loading lesson…</span>
    </div>
  );
}

export default function Lesson() {
  const { lessonId } = useParams();
  const meta = lessonById(lessonId);
  usePageTitle(meta?.title);
  const completedAt = useProgress((s) => (meta ? s.completedLessons[meta.id] : undefined));
  const completeLesson = useProgress((s) => s.completeLesson);
  if (!meta) return <NotFound />;
  const Body = lessonComponents[meta.id];
  const { prev, next } = lessonNeighbors(meta.id);
  const unit = curriculum.units.find((u) => u.id === meta.unit);
  const number = curriculum.lessons.indexOf(meta) + 1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-2">
        <Link to="/learn" className="hover:text-ink">
          Learn
        </Link>
        <span aria-hidden> / </span>
        <span>
          Unit {meta.unit}: {unit?.title}
        </span>
      </nav>
      <header className="mt-4">
        <p className="tnum text-sm font-semibold text-accent">
          Lesson {number} of {curriculum.lessons.length}
        </p>
        <h1 className="mt-1 text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-[2.35rem]">{meta.title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-2">{meta.summary}</p>
        <div className="mt-5 rounded-2xl border border-line bg-card p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Target aria-hidden className="size-4 text-accent" /> After this lesson you can
            <span className="ml-auto inline-flex items-center gap-1 font-normal text-ink-2">
              <Clock aria-hidden className="size-3.5" /> {meta.minutes} min
            </span>
          </p>
          <ul className="mt-2 space-y-1 text-[0.95rem] text-ink">
            {meta.objectives.map((o) => (
              <li key={o} className="flex gap-2">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                {o}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <article className="lesson mt-8">
        <Suspense fallback={<LessonFallback />}>
          <Body />
        </Suspense>
      </article>

      <section aria-label="Finish lesson" className="mt-12 rounded-2xl border border-line bg-card p-5">
        {completedAt ? (
          <p className="flex items-center gap-2 font-semibold text-ink">
            <CircleCheck aria-hidden className="size-5 text-good-ink" /> Lesson complete
          </p>
        ) : (
          <Button onClick={() => completeLesson(meta.id)}>
            <CircleCheck aria-hidden className="size-4" /> Mark lesson complete
          </Button>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <ButtonLink to={`/practice?lesson=${meta.id}`} variant="secondary" size="sm">
            Practise this lesson
          </ButtonLink>
          {meta.labs.map((id) => {
            const lab = labById(id);
            return lab ? (
              <ButtonLink key={id} to={`/labs/${id}`} variant="secondary" size="sm">
                Lab: {lab.title}
              </ButtonLink>
            ) : null;
          })}
        </div>
      </section>

      <nav aria-label="Lesson navigation" className="mt-8 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link to={`/learn/${prev.id}`} className="group rounded-2xl border border-line bg-card p-4 hover:border-accent/50">
            <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-ink-2">
              <ArrowLeft aria-hidden className="size-3.5" /> Previous
            </span>
            <span className="mt-1 block font-semibold text-ink group-hover:text-accent">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to={`/learn/${next.id}`}
            onClick={() => completeLesson(meta.id)}
            className="group rounded-2xl border border-line bg-card p-4 text-right hover:border-accent/50"
          >
            <span className="flex items-center justify-end gap-1 text-xs font-semibold uppercase tracking-wide text-ink-2">
              Next <ArrowRight aria-hidden className="size-3.5" />
            </span>
            <span className="mt-1 block font-semibold text-ink group-hover:text-accent">{next.title}</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
