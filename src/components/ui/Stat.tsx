import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** A single headline number with its label. Optional swatch carries series identity. */
export function Stat({
  label,
  value,
  sub,
  swatch,
  className,
  size = 'md',
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  swatch?: string;
  className?: string;
  size?: 'md' | 'lg';
}) {
  return (
    <div className={cn('min-w-0 rounded-xl border border-line bg-card px-4 py-3', className)}>
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink-2">
        {swatch && <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: swatch }} />}
        {label}
      </div>
      <div className={cn('tnum mt-0.5 font-semibold tracking-tight text-ink', size === 'lg' ? 'text-4xl' : 'text-2xl')}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-ink-2">{sub}</div>}
    </div>
  );
}
