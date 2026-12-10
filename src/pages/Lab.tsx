import { BookOpen } from 'lucide-react';
import { Suspense } from 'react';
import { Link, useParams } from 'react-router';
import { lessonById } from '@/data/curriculum';
import { labById, labs } from '@/data/labs';
import { labComponents } from '@/labs';
import { usePageTitle } from '@/lib/usePageTitle';
import NotFound from './NotFound';

export default function Lab() {
  const { labId } = useParams();
  const meta = labById(labId);
  usePageTitle(meta?.title);
  if (!meta) return <NotFound />;
  const Body = labComponents[meta.id];
  const lesson = lessonById(meta.lesson);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-2">
        <Link to="/labs" className="hover:text-ink">
          Labs
        </Link>
        <span aria-hidden> / </span>
        <span>{meta.title}</span>
      </nav>
      <header className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink">{meta.title}</h1>
          <p className="mt-2 max-w-2xl text-ink-2">{meta.summary}</p>
        </div>
        {lesson && (
          <Link to={`/learn/${lesson.id}`} className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline">
            <BookOpen aria-hidden className="size-4" /> Lesson: {lesson.title}
          </Link>
        )}
      </header>
      <div className="mt-6">
        <Suspense
          fallback={
            <div className="grid min-h-[40vh] place-items-center" role="status">
              <span className="size-6 animate-spin rounded-full border-2 border-line border-t-accent" />
              <span className="sr-only">Loading lab…</span>
            </div>
          }
        >
          <Body />
        </Suspense>
      </div>
      <nav aria-label="Other labs" className="mt-12 border-t border-line pt-6">
        <p className="text-sm font-semibold text-ink">Other labs</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {labs
            .filter((l) => l.id !== meta.id)
            .map((l) => (
              <li key={l.id}>
                <Link to={`/labs/${l.id}`} className="inline-flex min-h-9 items-center rounded-full border border-line bg-card px-3 text-sm text-ink-2 hover:text-ink">
                  {l.title}
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </div>
  );
}
