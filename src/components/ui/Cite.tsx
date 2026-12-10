import { ExternalLink } from 'lucide-react';
import { sourceHref, sources, type SourceId } from '@/data/sources';

/** Inline citation, e.g. (Manrai 2014; Morgan 2021), each linking to PubMed or the DOI. */
export function Cite({ ids }: { ids: SourceId | SourceId[] }) {
  const list = Array.isArray(ids) ? ids : [ids];
  return (
    <span className="whitespace-normal text-[0.9em] text-ink-2">
      (
      {list.map((id, i) => {
        const src = sources[id];
        const href = sourceHref(src);
        // inside parentheses, "Cohen 2016 (Cochrane)" reads better as "Cohen 2016, Cochrane"
        const label = src.short.replace(/\s*\(([^)]*)\)/g, ', $1');
        return (
          <span key={id}>
            {i > 0 && '; '}
            {href ? (
              <a href={href} target="_blank" rel="noreferrer" title={src.citation} className="plain underline decoration-dotted underline-offset-2 hover:text-accent">
                {label}
              </a>
            ) : (
              <span title={src.citation}>{label}</span>
            )}
          </span>
        );
      })}
      )
    </span>
  );
}

/** Full reference list. */
export function SourceList({ ids, title = 'Sources' }: { ids: SourceId[]; title?: string }) {
  const unique = [...new Set(ids)];
  return (
    <section aria-labelledby="sources-heading" className="mt-12 border-t border-line pt-6">
      <h2 id="sources-heading" className="text-base font-semibold text-ink">
        {title}
      </h2>
      <ol className="mt-3 space-y-2 text-sm leading-relaxed text-ink-2 [overflow-wrap:anywhere]">
        {unique.map((id) => {
          const src = sources[id];
          const href = sourceHref(src);
          return (
            <li key={id} id={`src-${id}`}>
              {src.citation}{' '}
              {href && (
                <a href={href} target="_blank" rel="noreferrer" className="plain inline-flex items-center gap-1 text-accent underline underline-offset-2">
                  {src.pmid ? `PubMed ${src.pmid}` : src.doi ? 'DOI' : 'Link'}
                  <ExternalLink aria-hidden className="size-3" />
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
