import type { ReactNode } from 'react';

/** Hover read-out positioned over a chart. Content duplicates information shown elsewhere. */
export function ChartTooltip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const left = Math.min(Math.max(x + 12, 4), width - 184);
  return (
    <div
      className="pointer-events-none absolute z-10 w-44 rounded-lg border border-line bg-card/95 px-3 py-2 text-xs leading-relaxed text-ink shadow-lg"
      style={{ left, top: Math.max(0, y - 8) }}
      aria-hidden
    >
      {children}
    </div>
  );
}

export function TipRow({ label, value, swatch }: { label: string; value: string; swatch?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-1.5 text-ink-2">
        {swatch && <span className="size-2 rounded-full" style={{ background: swatch }} />}
        {label}
      </span>
      <span className="tnum font-semibold">{value}</span>
    </div>
  );
}

/** Legend row; identity is never carried by colour alone (labels always present). */
export function Legend({ items }: { items: Array<{ label: string; color: string; shape?: 'dot' | 'line' | 'band' | 'ring' }> }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-2">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-1.5">
          {it.shape === 'line' ? (
            <span aria-hidden className="h-0.5 w-4 rounded" style={{ background: it.color }} />
          ) : it.shape === 'band' ? (
            <span aria-hidden className="h-2.5 w-4 rounded-sm" style={{ background: it.color }} />
          ) : it.shape === 'ring' ? (
            <span aria-hidden className="size-2.5 rounded-full border-2" style={{ borderColor: it.color }} />
          ) : (
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: it.color }} />
          )}
          {it.label}
        </li>
      ))}
    </ul>
  );
}
