import { ButtonLink } from '@/components/ui/Button';
import { usePageTitle } from '@/lib/usePageTitle';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <p className="tnum text-sm font-semibold text-accent">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Page not found</h1>
      <p className="mt-3 text-ink-2">The page may have moved in the latest version of the course.</p>
      <div className="mt-6 flex justify-center gap-3">
        <ButtonLink to="/">Home</ButtonLink>
        <ButtonLink to="/learn" variant="secondary">
          All lessons
        </ButtonLink>
      </div>
    </div>
  );
}
