import { ArrowRight, FlaskConical } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { QuestionCard } from '@/components/practice/QuestionCard';
import { questionById } from '@/data/questions';
import { cn } from '@/lib/cn';
import { ScrollX } from '@/components/ui/ScrollX';

/** A titled lesson section with an anchor. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24">
      <h2 id={`${id}-h`}>{title}</h2>
      {children}
    </section>
  );
}

/** Interactive figure inside a lesson. */
export function Figure({ title, caption, children, className }: { title?: string; caption?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <figure className={cn('not-prose my-6 rounded-2xl border border-line bg-card p-4 sm:p-5', className)}>
      {title && <p className="mb-3 text-sm font-semibold text-ink">{title}</p>}
      {children}
      {caption && <figcaption className="mt-3 text-sm leading-relaxed text-ink-2">{caption}</figcaption>}
    </figure>
  );
}

/** Inline retrieval-practice check drawn from the question bank. */
export function Check({ id }: { id: string }) {
  const q = questionById(id);
  if (!q) return null;
  return <QuestionCard question={q} eyebrow="Check yourself" className="my-6 text-base" />;
}

/** Display formula. */
export function Formula({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ScrollX label={label ?? 'Formula'} className="my-5 rounded-xl bg-sunken px-4 py-3">
      {label && <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-2">{label}</div>}
      <div className="tnum font-mono text-[0.95rem] leading-relaxed text-ink">{children}</div>
    </ScrollX>
  );
}

/** Stacked fraction for formulas. */
export function Frac({ n, d }: { n: ReactNode; d: ReactNode }) {
  return (
    <span className="mx-1 inline-flex flex-col items-center align-middle leading-tight">
      <span className="border-b border-ink px-1 pb-0.5">{n}</span>
      <span className="px-1 pt-0.5">{d}</span>
    </span>
  );
}

/** Worked example with numbered steps. */
export function Worked({ title, steps, result }: { title: string; steps: ReactNode[]; result: ReactNode }) {
  return (
    <div className="my-5 rounded-xl border border-line bg-card p-4">
      <p className="text-sm font-semibold text-ink">Worked example — {title}</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-[0.98rem]">
        {steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <p className="mt-2 rounded-lg bg-accent-soft px-3 py-2 font-medium text-ink">{result}</p>
    </div>
  );
}

/** Link card to a related lab. */
export function LabLink({ to, title, children }: { to: string; title: string; children: ReactNode }) {
  return (
    <Link to={to} className="plain group my-6 flex items-center gap-4 rounded-2xl border border-accent/30 bg-accent-soft p-4 no-underline">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-on-accent">
        <FlaskConical aria-hidden className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{title}</span>
        <span className="block text-sm text-ink-2">{children}</span>
      </span>
      <ArrowRight aria-hidden className="size-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/** End-of-lesson summary. */
export function Takeaways({ items }: { items: ReactNode[] }) {
  return (
    <section aria-labelledby="takeaways-h" className="mt-10 rounded-2xl border border-line bg-card p-5">
      <h2 id="takeaways-h" className="!mt-0 text-lg font-semibold">
        Take-aways
      </h2>
      <ul className="mt-2 space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex gap-3">
            <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Short inline statistic for prose, e.g. <Num>2%</Num>. */
export function Num({ children }: { children: ReactNode }) {
  return <strong className="tnum">{children}</strong>;
}
