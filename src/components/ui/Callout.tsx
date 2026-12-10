import { CircleCheck, Info, Lightbulb, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Kind = 'key' | 'pitfall' | 'note' | 'practice';

const styles: Record<Kind, { icon: LucideIcon; label: string; box: string; iconClass: string }> = {
  key: { icon: Lightbulb, label: 'Key idea', box: 'border-accent/30 bg-accent-soft', iconClass: 'text-accent' },
  pitfall: { icon: TriangleAlert, label: 'Pitfall', box: 'border-warn/40 bg-warn-soft', iconClass: 'text-warn-ink' },
  note: { icon: Info, label: 'Note', box: 'border-line bg-sunken', iconClass: 'text-ink-2' },
  practice: { icon: CircleCheck, label: 'In practice', box: 'border-good/30 bg-good-soft', iconClass: 'text-good-ink' },
};

export function Callout({ kind = 'note', title, children, className }: { kind?: Kind; title?: string; children: ReactNode; className?: string }) {
  const s = styles[kind];
  const Icon = s.icon;
  return (
    <aside className={cn('my-5 rounded-xl border p-4 text-[0.98rem] leading-relaxed', s.box, className)}>
      <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-ink">
        <Icon aria-hidden className={cn('size-4 shrink-0', s.iconClass)} />
        {title ?? s.label}
      </p>
      <div className="text-ink [&>p+p]:mt-2 [&_ul]:mt-1 [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
    </aside>
  );
}
