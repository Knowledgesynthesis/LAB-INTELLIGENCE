import { BookOpen, FlaskConical, Library, Monitor, Moon, Stethoscope, Sun, Target } from 'lucide-react';
import { Suspense } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router';
import { curriculum } from '@/data/curriculum';
import { cn } from '@/lib/cn';
import { useProgress, type Theme } from '@/stores/progress';
import { ProgressRing } from './ui/ProgressRing';

const nav = [
  { to: '/learn', label: 'Learn', icon: BookOpen },
  { to: '/labs', label: 'Labs', icon: FlaskConical },
  { to: '/cases', label: 'Cases', icon: Stethoscope },
  { to: '/practice', label: 'Practice', icon: Target },
  { to: '/reference', label: 'Reference', icon: Library },
];

const nextTheme: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' };
const themeIcon = { system: Monitor, light: Sun, dark: Moon };

function ThemeToggle() {
  const theme = useProgress((s) => s.theme);
  const setTheme = useProgress((s) => s.setTheme);
  const Icon = themeIcon[theme];
  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme[theme])}
      className="grid size-10 place-items-center rounded-lg text-ink-2 hover:bg-sunken hover:text-ink"
      aria-label={`Theme: ${theme}. Switch to ${nextTheme[theme]}`}
      title={`Theme: ${theme}`}
    >
      <Icon aria-hidden className="size-5" />
    </button>
  );
}

function CourseProgress() {
  const done = useProgress((s) => Object.keys(s.completedLessons).length);
  const share = done / curriculum.lessons.length;
  return (
    // the accessible name includes the number shown in the ring (WCAG 2.5.3, label in name)
    <Link to="/progress" className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-sunken" aria-label={`Your progress: ${Math.round(share * 100)}% of lessons complete`}>
      <ProgressRing value={share} size={34} label="Course progress" />
    </Link>
  );
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-lg pr-2 font-semibold tracking-tight text-ink">
      <img src="/favicon.svg" alt="" width={28} height={28} className="rounded-md" />
      <span>Lab Intelligence</span>
    </Link>
  );
}

function PageFallback() {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <span className="size-6 animate-spin rounded-full border-2 border-line border-t-accent" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function AppShell() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-page/85 backdrop-blur supports-[backdrop-filter]:bg-page/70">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Logo />
          <nav aria-label="Main" className="ml-4 hidden flex-1 md:block">
            <ul className="flex items-center gap-1">
              {nav.map(({ to, label }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        'rounded-lg px-3 py-2 text-[0.9375rem] font-medium transition-colors',
                        isActive ? 'bg-sunken text-ink' : 'text-ink-2 hover:text-ink',
                      )
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <CourseProgress />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1 pb-24 md:pb-0">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="border-t border-line pb-24 md:pb-0">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-ink-2 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Evidence reviewed December 2026. A learning tool — apply local protocols and clinical judgment.</p>
          <p>
            <Link to="/reference#sources" className="underline underline-offset-2 hover:text-ink">
              Sources
            </Link>
            {' · '}
            <Link to="/progress" className="underline underline-offset-2 hover:text-ink">
              Progress
            </Link>
          </p>
        </div>
      </footer>

      {/* Bottom tab bar on small screens */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 backdrop-blur md:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5 pb-[env(safe-area-inset-bottom)]">
          {nav.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  cn('flex h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-medium', isActive ? 'text-accent' : 'text-ink-2')
                }
              >
                <Icon aria-hidden className="size-5" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <ScrollRestoration />
    </div>
  );
}
