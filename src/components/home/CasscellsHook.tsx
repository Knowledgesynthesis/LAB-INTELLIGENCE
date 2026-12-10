import { CircleCheck, CircleX } from 'lucide-react';
import { useState } from 'react';
import { Cite } from '@/components/ui/Cite';
import { IconArray } from '@/components/viz/IconArray';
import { cn } from '@/lib/cn';
import { naturalFrequencies } from '@/lib/math/probability';
import { useProgress } from '@/stores/progress';

const options = [
  { label: 'About 95%', correct: false },
  { label: 'About 50%', correct: false },
  { label: 'About 2%', correct: true },
  { label: 'About 0.1%', correct: false },
];

/** The classic base-rate question (Casscells 1978; Manrai 2014), answered before any teaching. */
export function CasscellsHook() {
  const [picked, setPicked] = useState<number | null>(null);
  const recordAnswer = useProgress((s) => s.recordAnswer);
  const counts = naturalFrequencies(1000, 0.001, 1, 0.95);
  const answered = picked !== null;
  const correct = answered && options[picked].correct;
  return (
    <div className="rounded-2xl border border-line bg-card p-5 shadow-sm sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">Try this first</p>
      <p className="mt-2 text-[1.05rem] font-medium leading-relaxed text-ink">
        A disease affects 1 in 1,000 people. A test detects every case and has a 5% false-positive rate. Someone tests positive. How likely is it
        that they have the disease?
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {options.map((o, i) => {
          const show = answered && (o.correct || picked === i);
          return (
            <button
              key={o.label}
              type="button"
              disabled={answered}
              onClick={() => {
                setPicked(i);
                recordAnswer('br-casscells', o.correct);
              }}
              className={cn(
                'flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 text-[0.95rem] font-medium transition-colors',
                !answered && 'border-line bg-card text-ink hover:border-accent hover:bg-accent-soft',
                show && o.correct && 'border-good bg-good-soft text-ink',
                show && !o.correct && 'border-bad bg-bad-soft text-ink',
                answered && !show && 'border-line text-ink-2',
              )}
            >
              {show && (o.correct ? <CircleCheck aria-hidden className="size-4 text-good-ink" /> : <CircleX aria-hidden className="size-4 text-bad-ink" />)}
              {o.label}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <div className="mt-5 space-y-4">
            <p className="text-[0.98rem] leading-relaxed text-ink">
              <strong>{correct ? 'Right — about 2%.' : 'The answer is about 2%.'}</strong> Of 1,000 people, 1 has the disease and tests positive.
              About 50 of the 999 without it also test positive. Only 1 in 51 positives is real.
            </p>
            <IconArray counts={counts} highlight="positives" />
            <p className="text-sm text-ink-2">
              In 2014, 77% of physicians and students at a teaching hospital got this wrong; the most common answer was 95%{' '}
              <Cite ids="manrai2014" />. A 2021 survey of 553 practitioners found the same median answer <Cite ids="morgan2021" />.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
