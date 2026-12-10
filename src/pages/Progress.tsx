import { CircleCheck, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Segmented } from '@/components/ui/Segmented';
import { Stat } from '@/components/ui/Stat';
import { cases } from '@/data/cases';
import { curriculum } from '@/data/curriculum';
import { questions, questionsForLesson } from '@/data/questions';
import { usePageTitle } from '@/lib/usePageTitle';
import { useProgress, type Theme } from '@/stores/progress';

export default function Progress() {
  usePageTitle('Progress');
  const s = useProgress();
  const [confirm, setConfirm] = useState(false);
  const lessonsDone = curriculum.lessons.filter((l) => s.completedLessons[l.id]).length;
  const answered = Object.keys(s.answers).filter((id) => questions.some((q) => q.id === id)).length;
  const correct = Object.entries(s.answers).filter(([id, a]) => a.correct && questions.some((q) => q.id === id)).length;
  const casesDone = cases.filter((c) => s.cases[c.id]).length;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Your progress</h1>
      <p className="mt-2 text-ink-2">Stored only in this browser.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Lessons" value={`${lessonsDone}/${curriculum.lessons.length}`} />
        <Stat label="Questions correct" value={`${correct}/${questions.length}`} sub={`${answered} attempted`} />
        <Stat label="Cases completed" value={`${casesDone}/${cases.length}`} />
        <Stat label="Gym" value={s.gym.correct} sub={`${s.gym.attempted} attempted · best streak ${s.gym.bestStreak}`} />
      </div>

      <section aria-labelledby="by-lesson" className="mt-10">
        <h2 id="by-lesson" className="text-xl font-semibold text-ink">
          By lesson
        </h2>
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-card">
          {curriculum.lessons.map((l, i) => {
            const qs = questionsForLesson(l.id);
            const right = qs.filter((q) => s.answers[q.id]?.correct).length;
            return (
              <li key={l.id} className="flex items-center gap-4 px-4 py-3">
                <ProgressRing value={qs.length ? right / qs.length : 0} size={36} label={`${l.title} checks correct`} />
                <Link to={`/learn/${l.id}`} className="min-w-0 flex-1 text-ink hover:text-accent">
                  <span className="tnum text-ink-2">{i + 1}.</span> {l.title}
                </Link>
                <span className="tnum hidden text-sm text-ink-2 sm:inline">
                  {right}/{qs.length} checks
                </span>
                {s.completedLessons[l.id] ? <CircleCheck aria-label="Completed" className="size-5 text-good-ink" /> : <span className="w-5" />}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="settings" className="mt-10 space-y-6">
        <h2 id="settings" className="text-xl font-semibold text-ink">
          Settings
        </h2>
        <Segmented<Theme>
          label="Theme"
          value={s.theme}
          onChange={s.setTheme}
          options={[
            { value: 'system', label: 'System' },
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
        />
        <div>
          {confirm ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-ink">Erase all progress?</span>
              <Button
                onClick={() => {
                  s.reset();
                  setConfirm(false);
                }}
              >
                Yes, reset
              </Button>
              <Button variant="secondary" onClick={() => setConfirm(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button variant="secondary" onClick={() => setConfirm(true)}>
              <RotateCcw aria-hidden className="size-4" /> Reset progress
            </Button>
          )}
        </div>
      </section>
    </div>
  );
}
