import { ArrowRight, CircleCheck, CircleX, Flame, RotateCcw, Shuffle } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { QuestionCard } from '@/components/practice/QuestionCard';
import { Button } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Segmented';
import { curriculum } from '@/data/curriculum';
import { questionById, questions, questionsForLesson, type Question } from '@/data/questions';
import { cn } from '@/lib/cn';
import { fmtNum } from '@/lib/format';
import { makeProblem, type GymProblem } from '@/lib/gym';
import { usePageTitle } from '@/lib/usePageTitle';
import { useProgress } from '@/stores/progress';

type Mode = 'quiz' | 'lesson' | 'review' | 'gym';

function shuffled<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Quiz() {
  const [set, setSet] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const start = () => {
    setSet(shuffled(questions).slice(0, 10));
    setIndex(0);
    setAnswered(false);
    setScore(0);
  };
  if (!set) {
    return (
      <div className="rounded-2xl border border-line bg-card p-6 text-center">
        <p className="text-lg font-semibold text-ink">Ten mixed questions from the whole course</p>
        <p className="mt-1 text-ink-2">Mixing topics (interleaving) builds the skill of recognising which idea applies.</p>
        <Button className="mt-4" onClick={start}>
          <Shuffle aria-hidden className="size-4" /> Start a quiz
        </Button>
      </div>
    );
  }
  if (index >= set.length) {
    return (
      <div className="rounded-2xl border border-line bg-card p-6 text-center">
        <p className="tnum text-4xl font-semibold text-ink">
          {score} / {set.length}
        </p>
        <p className="mt-1 text-ink-2">{score >= 8 ? 'Strong work.' : 'Missed questions are waiting in “Review mistakes”.'}</p>
        <Button className="mt-4" onClick={start}>
          <RotateCcw aria-hidden className="size-4" /> New quiz
        </Button>
      </div>
    );
  }
  const q = set[index];
  const lesson = curriculum.lessons.find((l) => l.id === q.lesson);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-ink-2">
        <span className="tnum">
          Question {index + 1} of {set.length}
        </span>
        <span className="tnum">Score {score}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(index / set.length) * 100}%` }} />
      </div>
      <QuestionCard
        key={q.id}
        question={q}
        eyebrow={lesson?.title}
        allowRetry={false}
        onAnswered={(correct) => {
          setAnswered(true);
          if (correct) setScore((s) => s + 1);
        }}
      />
      {answered && (
        <Button
          onClick={() => {
            setIndex((i) => i + 1);
            setAnswered(false);
          }}
        >
          {index + 1 < set.length ? 'Next question' : 'See score'} <ArrowRight aria-hidden className="size-4" />
        </Button>
      )}
    </div>
  );
}

function ByLesson({ lessonId, onLesson }: { lessonId: string; onLesson: (id: string) => void }) {
  const id = useId();
  const list = questionsForLesson(lessonId);
  return (
    <div className="space-y-4">
      <div className="max-w-md">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          Lesson
        </label>
        <select
          id={id}
          value={lessonId}
          onChange={(e) => onLesson(e.target.value)}
          className="h-11 w-full rounded-lg border border-line bg-card px-3 text-ink focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent"
        >
          {curriculum.lessons.map((l, i) => (
            <option key={l.id} value={l.id}>
              {i + 1}. {l.title}
            </option>
          ))}
        </select>
      </div>
      {list.map((q) => (
        <QuestionCard key={q.id} question={q} />
      ))}
    </div>
  );
}

function Review() {
  const answers = useProgress((s) => s.answers);
  const [ids] = useState(() => Object.entries(answers).filter(([, a]) => !a.correct).map(([id]) => id));
  const list = ids.map(questionById).filter((q): q is Question => Boolean(q));
  if (list.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-card p-6 text-center">
        <p className="text-lg font-semibold text-ink">Nothing to review</p>
        <p className="mt-1 text-ink-2">Questions you answer incorrectly anywhere in the course appear here until you get them right.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <p className="text-ink-2">
        {list.length} question{list.length > 1 ? 's' : ''} you last answered incorrectly. Spacing out retrieval beats re-reading.
      </p>
      {list.map((q) => (
        <QuestionCard key={q.id} question={q} />
      ))}
    </div>
  );
}

function parseNumber(raw: string): number {
  return Number(raw.replace(/[%\s,]/g, '').replace('−', '-'));
}

function Gym() {
  const id = useId();
  const recordGym = useProgress((s) => s.recordGym);
  const best = useProgress((s) => s.gym.bestStreak);
  const [problem, setProblem] = useState<GymProblem | null>(null);
  const [raw, setRaw] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(0);
  const next = () => {
    setProblem(makeProblem(Math.random));
    setRaw('');
    setResult(null);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!problem || result !== null) return;
    const v = parseNumber(raw);
    if (!Number.isFinite(v)) return;
    const ok = Math.abs(v - problem.answer) <= problem.tolerance;
    const s = ok ? streak + 1 : 0;
    setResult(ok);
    setStreak(s);
    recordGym(ok, s);
  };
  if (!problem) {
    return (
      <div className="rounded-2xl border border-line bg-card p-6 text-center">
        <p className="text-lg font-semibold text-ink">Calculation gym</p>
        <p className="mt-1 text-ink-2">Unlimited generated problems: post-test probability, predictive values, likelihood ratios, thresholds and change.</p>
        <Button className="mt-4" onClick={next}>
          Start
        </Button>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-ink-2">
        <span className="tnum inline-flex items-center gap-1">
          <Flame aria-hidden className="size-4 text-accent" /> Streak {streak}
        </span>
        <span className="tnum">Best {Math.max(best, streak)}</span>
      </div>
      <form onSubmit={submit} className="rounded-2xl border border-line bg-card p-5">
        <label htmlFor={id} className="block text-[1.02rem] font-medium leading-relaxed text-ink">
          {problem.prompt}
        </label>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative">
            <input
              id={id}
              inputMode="decimal"
              autoComplete="off"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              disabled={result !== null}
              className="tnum h-11 w-36 rounded-lg border border-line bg-card px-3 pr-8 text-ink focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent"
            />
            {problem.unit && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-2">{problem.unit}</span>}
          </div>
          {result === null ? (
            <Button type="submit">Check</Button>
          ) : (
            <Button onClick={next}>
              Next problem <ArrowRight aria-hidden className="size-4" />
            </Button>
          )}
        </div>
        <div aria-live="polite">
          {result !== null && (
            <div className={cn('mt-4 rounded-xl border p-4', result ? 'border-good/40 bg-good-soft' : 'border-bad/40 bg-bad-soft')}>
              <p className="flex items-center gap-2 font-semibold text-ink">
                {result ? <CircleCheck aria-hidden className="size-4 text-good-ink" /> : <CircleX aria-hidden className="size-4 text-bad-ink" />}
                {result ? 'Correct' : 'Not quite'} — answer {fmtNum(problem.answer, problem.answer < 1 ? 2 : 1)}
                {problem.unit}
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-[0.95rem] text-ink">
                {problem.solution.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

export default function Practice() {
  usePageTitle('Practice');
  const [params, setParams] = useSearchParams();
  const lessonParam = params.get('lesson');
  const validLesson = curriculum.lessons.some((l) => l.id === lessonParam) ? lessonParam! : curriculum.lessons[0].id;
  const modeParam = params.get('mode') as Mode | null;
  const mode: Mode = modeParam && ['quiz', 'lesson', 'review', 'gym'].includes(modeParam) ? modeParam : lessonParam ? 'lesson' : 'quiz';
  const setMode = (m: Mode) => setParams(m === 'lesson' ? { mode: m, lesson: validLesson } : { mode: m }, { replace: true });
  const total = questions.length;
  const answers = useProgress((s) => s.answers);
  const correct = Object.values(answers).filter((a) => a.correct).length;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Practice</h1>
      <p className="mt-2 text-ink-2">
        Retrieval practice makes learning stick. <span className="tnum">{correct}</span> of <span className="tnum">{total}</span> questions answered
        correctly so far.
      </p>
      <Segmented
        className="mt-6"
        label="Mode"
        hideLabel
        value={mode}
        onChange={setMode}
        options={[
          { value: 'quiz', label: 'Mixed quiz' },
          { value: 'lesson', label: 'By lesson' },
          { value: 'review', label: 'Review mistakes' },
          { value: 'gym', label: 'Calculation gym' },
        ]}
      />
      <div className="mt-6">
        {mode === 'quiz' && <Quiz />}
        {mode === 'lesson' && <ByLesson lessonId={validLesson} onLesson={(id) => setParams({ mode: 'lesson', lesson: id }, { replace: true })} />}
        {mode === 'review' && <Review />}
        {mode === 'gym' && <Gym />}
      </div>
    </div>
  );
}
