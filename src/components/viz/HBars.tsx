interface Row {
  label: string;
  sub?: string;
  value: number;
  note?: string;
}

/** Simple single-series horizontal bars with direct value labels (percentages). */
export function HBars({ rows, max = 100, summary }: { rows: Row[]; max?: number; summary: string }) {
  return (
    <div className="space-y-3" role="img" aria-label={summary}>
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
          <div className="text-sm">
            <div className="font-medium text-ink">{r.label}</div>
            {r.sub && <div className="text-xs text-ink-2">{r.sub}</div>}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <div className="h-5 flex-none rounded-r-[4px] bg-accent" style={{ width: `calc(${r.value / max} * (100% - 4rem))` }} />
              <span className="tnum whitespace-nowrap text-sm font-semibold text-ink">{r.value.toFixed(1)}%</span>
            </div>
            {r.note && <div className="tnum mt-0.5 text-xs text-ink-2">{r.note}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
