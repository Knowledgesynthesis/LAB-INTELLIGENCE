import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Theme = 'system' | 'light' | 'dark';

export interface AnswerRecord {
  correct: boolean;
  attempts: number;
  lastAt: number;
}

export interface CaseRecord {
  completedAt: number;
  /** decisions rated best or acceptable / total decisions on the path taken */
  good: number;
  total: number;
}

interface ProgressState {
  theme: Theme;
  completedLessons: Record<string, number>;
  answers: Record<string, AnswerRecord>;
  cases: Record<string, CaseRecord>;
  gym: { attempted: number; correct: number; bestStreak: number };
  setTheme: (theme: Theme) => void;
  completeLesson: (id: string) => void;
  recordAnswer: (id: string, correct: boolean) => void;
  recordCase: (id: string, good: number, total: number) => void;
  recordGym: (correct: boolean, streak: number) => void;
  reset: () => void;
}

const initial = {
  theme: 'system' as Theme,
  completedLessons: {},
  answers: {},
  cases: {},
  gym: { attempted: 0, correct: 0, bestStreak: 0 },
};

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      ...initial,
      setTheme: (theme) => set({ theme }),
      completeLesson: (id) =>
        set((s) => (s.completedLessons[id] ? s : { completedLessons: { ...s.completedLessons, [id]: Date.now() } })),
      recordAnswer: (id, correct) =>
        set((s) => ({
          answers: {
            ...s.answers,
            [id]: { correct, attempts: (s.answers[id]?.attempts ?? 0) + 1, lastAt: Date.now() },
          },
        })),
      recordCase: (id, good, total) =>
        set((s) => {
          const prev = s.cases[id];
          const better = !prev || good / total >= prev.good / prev.total;
          return better ? { cases: { ...s.cases, [id]: { completedAt: Date.now(), good, total } } } : s;
        }),
      recordGym: (correct, streak) =>
        set((s) => ({
          gym: {
            attempted: s.gym.attempted + 1,
            correct: s.gym.correct + (correct ? 1 : 0),
            bestStreak: Math.max(s.gym.bestStreak, streak),
          },
        })),
      reset: () => set((s) => ({ ...initial, theme: s.theme })),
    }),
    {
      name: 'lab-intelligence-v2',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ theme, completedLessons, answers, cases, gym }) => ({ theme, completedLessons, answers, cases, gym }),
    },
  ),
);

/** Applies the theme class to <html> and keeps it in sync with the OS setting. */
export function syncTheme(): () => void {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = () => {
    const { theme } = useProgress.getState();
    const dark = theme === 'dark' || (theme === 'system' && media.matches);
    document.documentElement.classList.toggle('dark', dark);
  };
  apply();
  const unsub = useProgress.subscribe(apply);
  media.addEventListener('change', apply);
  // The previous version of the app stored data under another key; drop it.
  try {
    localStorage.removeItem('lab-intelligence-storage');
  } catch {
    /* storage unavailable */
  }
  return () => {
    unsub();
    media.removeEventListener('change', apply);
  };
}
