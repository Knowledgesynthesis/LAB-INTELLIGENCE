import { ArrowRight, CircleCheck, CircleX, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Cite } from '@/components/ui/Cite';
import { orderItems } from '@/data/orders';
import { cn } from '@/lib/cn';

type Choice = 'high' | 'low';

/** One-at-a-time drill: is this order worth placing? Immediate, sourced feedback. */
export function ValueSorter() {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [score, setScore] = useState(0);
  const done = index >= orderItems.length;
  const item = orderItems[Math.min(index, orderItems.length - 1)];
  const correct = choice !== null && choice === item.value;

  const choose = (c: Choice) => {
    if (choice) return;
    setChoice(c);
    if (c === item.value) setScore((s) => s + 1);
  };
  const next = () => {
    setChoice(null);
    setIndex((i) => i + 1);
  };
  const restart = () => {
    setIndex(0);
    setChoice(null);
    setScore(0);
  };

  if (done) {
    return (
      <div className="space-y-3 text-center">
        <p className="tnum text-3xl font-semibold text-ink">
          {score} / {orderItems.length}
        </p>
        <p className="text-ink-2">{score >= orderItems.length - 2 ? 'Excellent stewardship instincts.' : 'Review the explanations and try again.'}</p>
        <Button variant="secondary" onClick={restart}>
          <RotateCcw aria-hidden className="size-4" /> Start again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-ink-2">
        <span className="tnum">
          Order {index + 1} of {orderItems.length}
        </span>
        <span className="tnum">Score {score}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(index / orderItems.length) * 100}%` }} />
      </div>
      <div className="rounded-xl bg-sunken p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-2">{item.context}</p>
        <p className="mt-1 text-lg font-semibold text-ink">{item.order}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {(['high', 'low'] as const).map((c) => {
          const isAnswer = choice !== null && c === item.value;
          const isWrongPick = choice === c && c !== item.value;
          return (
            <button
              key={c}
              type="button"
              onClick={() => choose(c)}
              disabled={choice !== null}
              aria-pressed={choice === c}
              className={cn(
                'flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-[0.95rem] font-medium transition-colors',
                choice === null && 'border-line bg-card text-ink hover:border-accent hover:bg-accent-soft',
                isAnswer && 'border-good bg-good-soft text-ink',
                isWrongPick && 'border-bad bg-bad-soft text-ink',
                choice !== null && !isAnswer && !isWrongPick && 'border-line bg-card text-ink-2',
              )}
            >
              {isAnswer && <CircleCheck aria-hidden className="size-4 text-good-ink" />}
              {isWrongPick && <CircleX aria-hidden className="size-4 text-bad-ink" />}
              {c === 'high' ? 'Worth ordering' : 'Low value here'}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {choice && (
          <div className={cn('rounded-xl border p-4', correct ? 'border-good/40 bg-good-soft' : 'border-bad/40 bg-bad-soft')}>
            <p className="flex items-center gap-2 font-semibold text-ink">
              {correct ? <CircleCheck aria-hidden className="size-4 text-good-ink" /> : <CircleX aria-hidden className="size-4 text-bad-ink" />}
              {correct ? 'Correct' : 'Not quite'} — {item.value === 'high' ? 'worth ordering' : 'low value in this context'}
            </p>
            <p className="mt-1 text-[0.95rem] text-ink">
              {item.why} <Cite ids={item.sources} />
            </p>
            <Button className="mt-3" size="sm" onClick={next}>
              {index + 1 < orderItems.length ? 'Next order' : 'See score'} <ArrowRight aria-hidden className="size-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
