import { FlaskConical } from 'lucide-react';
import { Link } from 'react-router';
import { lessonById } from '@/data/curriculum';
import { labs } from '@/data/labs';
import { usePageTitle } from '@/lib/usePageTitle';

export default function Labs() {
  usePageTitle('Labs');
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Labs</h1>
      <p className="mt-2 max-w-2xl text-ink-2">Interactive tools built on published test accuracy and biological variation data. Use them with a lesson or on their own.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {labs.map((l) => (
          <li key={l.id}>
            <Link to={`/labs/${l.id}`} className="group flex h-full flex-col rounded-2xl border border-line bg-card p-5 transition-colors hover:border-accent/50">
              <span className="grid size-10 place-items-center rounded-xl bg-accent-soft">
                <FlaskConical aria-hidden className="size-5 text-accent" />
              </span>
              <span className="mt-4 text-lg font-semibold text-ink group-hover:text-accent">{l.title}</span>
              <span className="mt-1 flex-1 text-[0.95rem] leading-relaxed text-ink-2">{l.summary}</span>
              <span className="mt-3 text-xs text-ink-2">Lesson: {lessonById(l.lesson)?.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
