import type { Counts } from '@/lib/math/probability';
import { cn } from '@/lib/cn';
import { fmtInt, pct } from '@/lib/format';
import { C } from './scales';

function Node({ count, label, swatch, ring, className }: { count: number; label: string; swatch?: string; ring?: boolean; className?: string }) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-xl border bg-card px-2 py-2 text-center',
        ring ? 'border-accent ring-2 ring-accent/30' : 'border-line',
        className,
      )}
    >
      <div className="tnum text-lg font-semibold leading-tight text-ink sm:text-xl">{fmtInt(count)}</div>
      <div className="mt-0.5 flex items-center justify-center gap-1.5 text-[0.7rem] leading-tight text-ink-2 sm:text-xs">
        {swatch && <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: swatch }} />}
        <span>{label}</span>
      </div>
    </div>
  );
}

function Connectors({ from, to }: { from: number[]; to: number[][] }) {
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="block h-5 w-full" aria-hidden>
      {from.map((x, i) =>
        to[i].map((tx) => (
          <path key={`${x}-${tx}`} d={`M${x} 0 C ${x} 10, ${tx} 10, ${tx} 20`} fill="none" stroke="var(--axis)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        )),
      )}
    </svg>
  );
}

/** Natural-frequency tree: everyone → disease status → test result. */
export function FrequencyTree({ counts, emphasize }: { counts: Counts; emphasize?: 'positive' | 'negative' }) {
  const d = counts.tp + counts.fn;
  const h = counts.fp + counts.tn;
  const n = d + h;
  const pos = counts.tp + counts.fp;
  const neg = counts.fn + counts.tn;
  return (
    <figure className="m-0">
      <div className="mx-auto max-w-xl">
        <div className="mx-auto w-1/2">
          <Node count={n} label="people" />
        </div>
        <Connectors from={[50]} to={[[25, 75]]} />
        <div className="grid grid-cols-2 gap-2">
          <Node count={d} label="have the disease" swatch={C.pos} />
          <Node count={h} label="do not" swatch={C.neg} />
        </div>
        <Connectors from={[25, 75]} to={[[12.5, 37.5], [62.5, 87.5]]} />
        <div className="grid grid-cols-4 gap-2">
          <Node count={counts.tp} label="test +" swatch={C.pos} ring={emphasize === 'positive'} />
          <Node count={counts.fn} label="test −" swatch={C.pos} ring={emphasize === 'negative'} />
          <Node count={counts.fp} label="test +" swatch={C.neg} ring={emphasize === 'positive'} />
          <Node count={counts.tn} label="test −" swatch={C.neg} ring={emphasize === 'negative'} />
        </div>
      </div>
      {emphasize && (
        <figcaption className="mt-4 rounded-xl bg-sunken px-4 py-3 text-center text-[0.95rem] text-ink">
          {emphasize === 'positive' ? (
            <>
              <span className="tnum font-semibold">{fmtInt(pos)}</span> positive results;{' '}
              <span className="tnum font-semibold">{fmtInt(counts.tp)}</span> of them have the disease →{' '}
              <span className="tnum font-semibold">{pos ? pct(counts.tp / pos) : '—'}</span>
            </>
          ) : (
            <>
              <span className="tnum font-semibold">{fmtInt(neg)}</span> negative results;{' '}
              <span className="tnum font-semibold">{fmtInt(counts.fn)}</span> of them still have the disease →{' '}
              <span className="tnum font-semibold">{neg ? pct(counts.fn / neg) : '—'}</span> missed
            </>
          )}
        </figcaption>
      )}
    </figure>
  );
}
