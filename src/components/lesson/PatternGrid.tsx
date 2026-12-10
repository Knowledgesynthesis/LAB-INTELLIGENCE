import { Cite } from '@/components/ui/Cite';
import { errorPatterns } from '@/data/preanalytic';

/** Compact reference cards: the signature of each pre-analytic error and what to do. */
export function PatternGrid({ ids }: { ids?: string[] }) {
  const list = ids ? errorPatterns.filter((p) => ids.includes(p.id)) : errorPatterns;
  return (
    <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">
      {list.map((p) => (
        <article key={p.id} className="rounded-xl border border-line bg-card p-4 text-[0.95rem] leading-relaxed">
          <h3 className="!m-0 text-base font-semibold text-ink">{p.name}</h3>
          <p className="!mt-1 font-medium text-ink">{p.signature}</p>
          <p className="!mt-1.5 text-ink-2">
            <span className="font-semibold text-ink">Clue: </span>
            {p.clue}
          </p>
          <p className="!mt-1.5 text-ink-2">
            <span className="font-semibold text-ink">Do: </span>
            {p.action} <Cite ids={p.sources} />
          </p>
        </article>
      ))}
    </div>
  );
}
