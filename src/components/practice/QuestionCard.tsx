import { CircleCheck, CircleX, RotateCcw } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Cite } from '@/components/ui/Cite';
import type { Question } from '@/data/questions';
import { cn } from '@/lib/cn';
import { optionOrder } from '@/lib/shuffle';
import { useProgress } from '@/stores/progress';

interface QuestionCardProps {
  question: Question;
  /** called once per attempt */
  onAnswered?: (correct: boolean) => void;
  /** label shown above the prompt */
  eyebrow?: string;
  allowRetry?: boolean;
  className?: string;
}

function parseNumber(raw: string): number {
  return Number(raw.replace(/[%\s,]/g, '').replace('−', '-'));
}

/** Retrieval-practice question with immediate, explained feedback (multiple choice or numeric). */
export function QuestionCard({ question: q, onAnswered, eyebrow, allowRetry = true, className }: QuestionCardProps) {
  const recordAnswer = useProgress((s) => s.recordAnswer);
  const [picked, setPicked] = useState<number | null>(null);
  const [raw, setRaw] = useState('');
  const [result, setResult] = useState<null | { correct: boolean }>(null);
  const inputId = useId();
  const feedbackId = useId();
  const order = q.kind === 'mcq' ? (q.ordered ? q.options.map((_, i) => i) : optionOrder(q.options.length, q.id)) : [];

  const finish = (correct: boolean) => {
    setResult({ correct });
    recordAnswer(q.id, correct);
    onAnswered?.(correct);
  };

  const submitNumeric = (e: FormEvent) => {
    e.preventDefault();
    if (result) return;
    const v = parseNumber(raw);
    if (!Number.isFinite(v)) return;
    finish(q.kind === 'numeric' && Math.abs(v - q.answer) <= q.tolerance);
  };

  const retry = () => {
    setPicked(null);
    setRaw('');
    setResult(null);
  };

  return (
    <div className={cn('rounded-2xl border border-line bg-card p-5', className)}>
      {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-accent">{eyebrow}</p>}
      <p className="text-[1.02rem] font-medium leading-relaxed text-ink">{q.prompt}</p>

      {q.kind === 'mcq' ? (
        <ul className="mt-4 space-y-2" aria-describedby={result ? feedbackId : undefined}>
          {order.map((i, pos) => {
            const opt = q.options[i];
            const isAnswer = i === q.answer;
            const isPicked = i === picked;
            const state = result ? (isAnswer ? 'right' : isPicked ? 'wrong' : 'idle') : 'open';
            return (
              <li key={i}>
                <button
                  type="button"
                  disabled={!!result}
                  aria-pressed={isPicked}
                  onClick={() => {
                    setPicked(i);
                    finish(isAnswer);
                  }}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-[0.95rem] leading-snug transition-colors',
                    state === 'open' && 'border-line hover:border-accent hover:bg-accent-soft',
                    state === 'right' && 'border-good bg-good-soft',
                    state === 'wrong' && 'border-bad bg-bad-soft',
                    state === 'idle' && 'border-line opacity-60',
                  )}
                >
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-line text-[0.7rem] font-semibold text-ink-2">
                    {state === 'right' ? <CircleCheck aria-hidden className="size-5 text-good-ink" /> : state === 'wrong' ? <CircleX aria-hidden className="size-5 text-bad-ink" /> : String.fromCharCode(65 + pos)}
                  </span>
                  <span className="text-ink">
                    {opt}
                    {state === 'right' && <span className="sr-only"> (correct answer)</span>}
                    {state === 'wrong' && <span className="sr-only"> (your answer, incorrect)</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <form onSubmit={submitNumeric} className="mt-4 flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor={inputId} className="mb-1 block text-sm text-ink-2">
              Your answer{q.unit === '%' ? ' (%)' : ''}
            </label>
            <div className="flex items-center gap-2">
              <input
                id={inputId}
                inputMode="decimal"
                autoComplete="off"
                value={raw}
                disabled={!!result}
                onChange={(e) => setRaw(e.target.value)}
                className="tnum h-11 w-32 rounded-lg border border-line bg-page px-3 text-lg text-ink focus:border-accent focus:outline-none"
                aria-describedby={result ? feedbackId : undefined}
              />
              {q.unit === '%' && <span className="text-ink-2">%</span>}
            </div>
          </div>
          {!result && (
            <Button type="submit" disabled={!Number.isFinite(parseNumber(raw)) || raw.trim() === ''}>
              Check
            </Button>
          )}
        </form>
      )}

      <div aria-live="polite">
        {result && (
          <div id={feedbackId} className={cn('mt-4 rounded-xl border p-4', result.correct ? 'border-good/40 bg-good-soft' : 'border-bad/40 bg-bad-soft')}>
            <p className={cn('flex items-center gap-2 font-semibold', result.correct ? 'text-good-ink' : 'text-bad-ink')}>
              {result.correct ? <CircleCheck aria-hidden className="size-5" /> : <CircleX aria-hidden className="size-5" />}
              {result.correct ? 'Correct' : 'Not quite'}
              {q.kind === 'numeric' && (
                <span className="tnum font-normal text-ink">
                  — answer {q.answer}
                  {q.unit}
                </span>
              )}
            </p>
            <p className="mt-2 leading-relaxed text-ink">{q.explanation}</p>
            {q.sources && q.sources.length > 0 && (
              <p className="mt-2 text-sm">
                <Cite ids={q.sources} />
              </p>
            )}
            {allowRetry && !result.correct && (
              <Button variant="ghost" size="sm" className="mt-2 -ml-2" onClick={retry}>
                <RotateCcw aria-hidden className="size-4" /> Try again
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
