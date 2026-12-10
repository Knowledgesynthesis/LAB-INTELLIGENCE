import { ArrowDown, ArrowRight, ArrowUp, CircleCheck, CircleX, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { PatternGrid } from '@/components/lesson/PatternGrid';
import { Button } from '@/components/ui/Button';
import { Cite } from '@/components/ui/Cite';
import { detectiveCases, optionLabel, patternById } from '@/data/preanalytic';
import { cn } from '@/lib/cn';
import { lowerFirst } from '@/lib/format';
import { optionOrder } from '@/lib/shuffle';

export default function PreanalyticLab() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const done = index >= detectiveCases.length;
  const item = detectiveCases[Math.min(index, detectiveCases.length - 1)];
  const pattern = patternById(item.answer);

  const pick = (o: string) => {
    if (picked) return;
    setPicked(o);
    if (o === item.answer) setScore((s) => s + 1);
  };
  const next = () => {
    setPicked(null);
    setIndex((i) => i + 1);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-line bg-card p-5" aria-labelledby="detective-h">
        <h2 id="detective-h" className="sr-only">
          Detective challenge
        </h2>
        {done ? (
          <div className="space-y-3 py-6 text-center">
            <p className="tnum text-4xl font-semibold text-ink">
              {score} / {detectiveCases.length}
            </p>
            <p className="text-ink-2">{score >= 10 ? 'Sharp eyes. These patterns will save patients from needless treatment.' : 'Review the signatures below, then try again.'}</p>
            <Button
              variant="secondary"
              onClick={() => {
                setIndex(0);
                setPicked(null);
                setScore(0);
              }}
            >
              <RotateCcw aria-hidden className="size-4" /> Start again
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm text-ink-2">
              <span className="tnum">
                Case {index + 1} of {detectiveCases.length}
              </span>
              <span className="tnum">Score {score}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
              <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(index / detectiveCases.length) * 100}%` }} />
            </div>
            <p className="text-[1.02rem] leading-relaxed text-ink">{item.vignette}</p>
            <table className="w-full max-w-lg text-sm">
              <caption className="sr-only">Results</caption>
              <tbody>
                {item.results.map((r) => (
                  <tr key={r.label} className="border-b border-line last:border-0">
                    <th scope="row" className="py-2 pr-4 text-left font-normal text-ink-2">
                      {r.label}
                    </th>
                    <td className="tnum py-2 text-right font-semibold text-ink">
                      <span className="inline-flex items-center gap-1">
                        {r.value}
                        {r.flag === 'high' && (
                          <>
                            <ArrowUp aria-hidden className="size-3.5 text-ink-2" />
                            <span className="sr-only">(high)</span>
                          </>
                        )}
                        {r.flag === 'low' && (
                          <>
                            <ArrowDown aria-hidden className="size-3.5 text-ink-2" />
                            <span className="sr-only">(low)</span>
                          </>
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="font-medium text-ink">What explains these results?</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {optionOrder(item.options.length, item.id).map((k) => {
                const o = item.options[k];
                const isAnswer = picked !== null && o === item.answer;
                const isWrong = picked === o && o !== item.answer;
                return (
                  <li key={o}>
                    <button
                      type="button"
                      onClick={() => pick(o)}
                      disabled={picked !== null}
                      className={cn(
                        'flex min-h-12 w-full items-center gap-2 rounded-xl border px-4 py-2 text-left text-[0.95rem] transition-colors',
                        picked === null && 'border-line bg-card text-ink hover:border-accent hover:bg-accent-soft',
                        isAnswer && 'border-good bg-good-soft text-ink',
                        isWrong && 'border-bad bg-bad-soft text-ink',
                        picked !== null && !isAnswer && !isWrong && 'border-line text-ink-2',
                      )}
                    >
                      {isAnswer && <CircleCheck aria-hidden className="size-4 shrink-0 text-good-ink" />}
                      {isWrong && <CircleX aria-hidden className="size-4 shrink-0 text-bad-ink" />}
                      {optionLabel(o)}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div aria-live="polite">
              {picked && (
                <div className={cn('rounded-xl border p-4', picked === item.answer ? 'border-good/40 bg-good-soft' : 'border-bad/40 bg-bad-soft')}>
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    {picked === item.answer ? <CircleCheck aria-hidden className="size-4 text-good-ink" /> : <CircleX aria-hidden className="size-4 text-bad-ink" />}
                    {picked === item.answer ? 'Correct' : `Not quite — it’s ${lowerFirst(optionLabel(item.answer))}`}
                  </p>
                  <p className="mt-1 text-[0.95rem] text-ink">{item.explanation}</p>
                  {pattern && (
                    <p className="mt-2 text-sm text-ink-2">
                      <span className="font-semibold text-ink">Next step: </span>
                      {pattern.action} <Cite ids={pattern.sources} />
                    </p>
                  )}
                  <Button className="mt-3" size="sm" onClick={next}>
                    {index + 1 < detectiveCases.length ? 'Next case' : 'See score'} <ArrowRight aria-hidden className="size-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
      <details className="group rounded-2xl border border-line bg-card p-5">
        <summary className="cursor-pointer text-lg font-semibold text-ink">All twelve signatures</summary>
        <PatternGrid />
      </details>
    </div>
  );
}
