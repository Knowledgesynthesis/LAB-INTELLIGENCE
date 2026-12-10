import { ArrowDown, ArrowRight, ArrowUp, CircleAlert, CircleCheck, Lightbulb, RotateCcw, ThumbsUp, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { CaseMeter } from '@/components/cases/CaseMeter';
import { Button, ButtonLink } from '@/components/ui/Button';
import { SourceList } from '@/components/ui/Cite';
import { caseById, cases, type ClinicalCase, type Verdict } from '@/data/cases';
import { cn } from '@/lib/cn';
import { optionOrder } from '@/lib/shuffle';
import { usePageTitle } from '@/lib/usePageTitle';
import { useProgress } from '@/stores/progress';
import NotFound from './NotFound';

const verdicts: Record<Verdict, { label: string; icon: LucideIcon; box: string; icon_: string; good: boolean }> = {
  best: { label: 'Best choice', icon: CircleCheck, box: 'border-good/40 bg-good-soft', icon_: 'text-good-ink', good: true },
  acceptable: { label: 'Acceptable', icon: ThumbsUp, box: 'border-good/30 bg-good-soft', icon_: 'text-good-ink', good: true },
  'low-value': { label: 'Low value', icon: TriangleAlert, box: 'border-warn/50 bg-warn-soft', icon_: 'text-warn-ink', good: false },
  harmful: { label: 'Potentially harmful', icon: CircleAlert, box: 'border-bad/40 bg-bad-soft', icon_: 'text-bad-ink', good: false },
};

function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const v = verdicts[verdict];
  const Icon = v.icon;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
      <Icon aria-hidden className={cn('size-4', v.icon_)} />
      {v.label}
    </span>
  );
}

interface Step {
  nodeId: string;
  choice: number;
}

function Player({ c }: { c: ClinicalCase }) {
  const recordCase = useProgress((s) => s.recordCase);
  const [nodeId, setNodeId] = useState(c.start);
  const [path, setPath] = useState<Step[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const node = c.nodes[nodeId];
  const isEnd = !node.options || node.options.length === 0;
  const decisions = path.map((s) => ({ ...s, option: c.nodes[s.nodeId].options![s.choice], title: c.nodes[s.nodeId].title }));
  const good = decisions.filter((d) => verdicts[d.option.verdict].good).length;

  const choose = (i: number) => {
    if (choice !== null) return;
    setChoice(i);
    setPath((p) => [...p, { nodeId, choice: i }]);
  };
  const advance = () => {
    if (choice === null || !node.options) return;
    const nextId = node.options[choice].next;
    const nextNode = c.nodes[nextId];
    if (!nextNode.options || nextNode.options.length === 0) {
      const all = [...path];
      const g = all.filter((s) => verdicts[c.nodes[s.nodeId].options![s.choice].verdict].good).length;
      recordCase(c.id, g, all.length);
    }
    setNodeId(nextId);
    setChoice(null);
    toTop();
  };
  const restart = () => {
    setNodeId(c.start);
    setPath([]);
    setChoice(null);
    toTop();
  };
  // move keyboard and screen-reader focus to the new step, and bring it into view
  const toTop = () => {
    headingRef.current?.focus({ preventScroll: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="space-y-5">
      <p className="tnum text-sm font-medium text-ink-2">{isEnd ? 'Debrief' : `Decision ${choice === null ? path.length + 1 : path.length}`}</p>

      {c.meter && node.probability && (
        <CaseMeter label={c.meter.label} thresholds={c.meter.thresholds} now={node.probability.now} before={node.probability.before} note={node.probability.note} />
      )}

      <section aria-labelledby="node-h" className="rounded-2xl border border-line bg-card p-5 sm:p-6">
        <h2 id="node-h" ref={headingRef} tabIndex={-1} className="text-xl font-semibold text-ink focus:outline-none">
          {node.title}
        </h2>
        <div className="mt-3 space-y-3 text-[1.02rem] leading-relaxed text-ink">
          {node.narrative.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {node.data && node.data.length > 0 && (
          <table className="mt-4 w-full max-w-md text-sm">
            <caption className="sr-only">Findings</caption>
            <tbody>
              {node.data.map((d) => (
                <tr key={d.label} className="border-b border-line last:border-0">
                  <th scope="row" className="py-2 pr-4 text-left font-normal text-ink-2">
                    {d.label}
                  </th>
                  <td className="tnum py-2 text-right font-semibold text-ink">
                    <span className="inline-flex items-center gap-1">
                      {d.value}
                      {(d.flag === 'high' || d.flag === 'positive') && <ArrowUp aria-hidden className="size-3.5 text-ink-2" />}
                      {(d.flag === 'low' || d.flag === 'negative') && <ArrowDown aria-hidden className="size-3.5 text-ink-2" />}
                      {d.flag && <span className="sr-only">({d.flag})</span>}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!isEnd && node.options && (
          <div className="mt-6">
            <p className="font-semibold text-ink">{node.question}</p>
            <ul className="mt-3 space-y-2">
              {optionOrder(node.options.length, `${c.id}/${nodeId}`).map((i) => {
                const o = node.options![i];
                const chosen = choice === i;
                const v = verdicts[o.verdict];
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => choose(i)}
                      disabled={choice !== null}
                      className={cn(
                        'w-full rounded-xl border px-4 py-3 text-left text-[0.98rem] leading-snug transition-colors',
                        choice === null && 'border-line bg-card text-ink hover:border-accent hover:bg-accent-soft',
                        chosen && v.box,
                        choice !== null && !chosen && 'border-line text-ink-2',
                      )}
                    >
                      {o.label}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div aria-live="polite">
              {choice !== null && (
                <div className={cn('mt-4 rounded-xl border p-4', verdicts[node.options[choice].verdict].box)}>
                  <VerdictBadge verdict={node.options[choice].verdict} />
                  <p className="mt-1 text-[0.98rem] leading-relaxed text-ink">{node.options[choice].feedback}</p>
                  {node.options[choice].verdict !== 'best' && node.options.some((o) => o.verdict === 'best') && (
                    <p className="mt-2 text-sm text-ink-2">
                      <span className="font-semibold text-ink">Best option: </span>
                      {node.options.find((o) => o.verdict === 'best')?.label}
                    </p>
                  )}
                  <Button className="mt-3" size="sm" onClick={advance}>
                    Continue <ArrowRight aria-hidden className="size-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {isEnd && (
        <>
          {node.teaching && (
            <section aria-labelledby="teaching-h" className="rounded-2xl border border-accent/30 bg-accent-soft p-5">
              <h2 id="teaching-h" className="flex items-center gap-2 text-lg font-semibold text-ink">
                <Lightbulb aria-hidden className="size-5 text-accent" /> Teaching points
              </h2>
              <ul className="mt-2 space-y-2 text-[0.98rem] leading-relaxed text-ink">
                {node.teaching.map((t) => (
                  <li key={t} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                    {t}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="path-h" className="rounded-2xl border border-line bg-card p-5">
            <h2 id="path-h" className="text-lg font-semibold text-ink">
              Your decisions: <span className="tnum">{good}</span> of <span className="tnum">{decisions.length}</span> best or acceptable
            </h2>
            <ol className="mt-3 space-y-3">
              {decisions.map((d, i) => (
                <li key={i} className="rounded-xl border border-line p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-2">{d.title}</p>
                  <p className="mt-0.5 text-[0.95rem] text-ink">{d.option.label}</p>
                  <div className="mt-1">
                    <VerdictBadge verdict={d.option.verdict} />
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button variant="secondary" onClick={restart}>
                <RotateCcw aria-hidden className="size-4" /> Play again
              </Button>
              {(() => {
                const idx = cases.findIndex((x) => x.id === c.id);
                const next = cases[(idx + 1) % cases.length];
                return (
                  <ButtonLink to={`/cases/${next.id}`}>
                    Next case: {next.title} <ArrowRight aria-hidden className="size-4" />
                  </ButtonLink>
                );
              })()}
            </div>
          </section>
          <SourceList ids={c.sources} />
        </>
      )}
    </div>
  );
}

export default function CasePlayer() {
  const { caseId } = useParams();
  const c = caseById(caseId);
  usePageTitle(c?.title);
  if (!c) return <NotFound />;
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-2">
        <Link to="/cases" className="hover:text-ink">
          Cases
        </Link>
        <span aria-hidden> / </span>
        <span>{c.title}</span>
      </nav>
      <header className="mb-6 mt-3">
        <p className="text-sm font-semibold text-accent">{c.setting}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink">{c.title}</h1>
        <p className="mt-2 text-ink-2">{c.summary}</p>
      </header>
      <Player key={c.id} c={c} />
    </div>
  );
}
