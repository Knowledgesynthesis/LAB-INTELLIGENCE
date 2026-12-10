import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type Tone = 'good' | 'warn' | 'bad' | 'info';

const tones: Record<Tone, { icon: LucideIcon; box: string; icon_: string }> = {
  good: { icon: CircleCheck, box: 'border-good/40 bg-good-soft', icon_: 'text-good-ink' },
  warn: { icon: TriangleAlert, box: 'border-warn/50 bg-warn-soft', icon_: 'text-warn-ink' },
  bad: { icon: CircleAlert, box: 'border-bad/40 bg-bad-soft', icon_: 'text-bad-ink' },
  info: { icon: Info, box: 'border-accent/30 bg-accent-soft', icon_: 'text-accent' },
};

/** Outcome panel: status colour is always paired with an icon and a text label. */
export function StatusBox({ tone, title, children, className }: { tone: Tone; title: ReactNode; children?: ReactNode; className?: string }) {
  const t = tones[tone];
  const Icon = t.icon;
  return (
    <div role="status" aria-live="polite" className={cn('rounded-xl border p-4', t.box, className)}>
      <p className="flex items-center gap-2 font-semibold text-ink">
        <Icon aria-hidden className={cn('size-5 shrink-0', t.icon_)} />
        {title}
      </p>
      {children && <div className="mt-1 text-[0.95rem] leading-relaxed text-ink">{children}</div>}
    </div>
  );
}
