import type { Counts } from '@/lib/math/probability';
import { fmtInt } from '@/lib/format';
import { Legend } from './chart';
import { C, useWidth } from './scales';

type Cat = 'tp' | 'fn' | 'fp' | 'tn';

const style: Record<Cat, { fill: string; stroke?: string; label: string }> = {
  tp: { fill: C.pos, label: 'Disease, test positive' },
  fn: { fill: C.posSoft, stroke: C.pos, label: 'Disease, test negative' },
  fp: { fill: C.neg, label: 'No disease, test positive' },
  tn: { fill: C.negSoft, stroke: 'color-mix(in srgb, var(--neg) 35%, transparent)', label: 'No disease, test negative' },
};

interface IconArrayProps {
  counts: Counts;
  /** dim everyone except people who tested positive (or negative) */
  highlight?: 'positives' | 'negatives' | 'none';
  /** group by test result (default, shows PPV) or by disease status (shows prevalence) */
  order?: 'result' | 'disease';
  showLegend?: boolean;
}

/**
 * Natural-frequency icon array (Gigerenzer & Hoffrage 1995). Colour = disease status
 * (orange present, blue absent); saturated = positive test, pale = negative test.
 */
export function IconArray({ counts, highlight = 'none', order = 'result', showLegend = true }: IconArrayProps) {
  const [ref, width] = useWidth<HTMLDivElement>(560);
  const n = counts.tp + counts.fn + counts.fp + counts.tn;
  const cols = n <= 100 ? 20 : width >= 520 ? 50 : 25;
  const maxCell = n <= 100 ? 26 : 13;
  const cell = Math.min(maxCell, width / cols);
  const rows = Math.ceil(n / cols);
  const r = cell * 0.4;
  const seq: Cat[] = order === 'result' ? ['tp', 'fp', 'fn', 'tn'] : ['tp', 'fn', 'fp', 'tn'];
  const cats: Cat[] = [];
  for (const c of seq) for (let i = 0; i < counts[c]; i++) cats.push(c);
  const dim = (c: Cat) =>
    (highlight === 'positives' && (c === 'fn' || c === 'tn')) || (highlight === 'negatives' && (c === 'tp' || c === 'fp'));

  const summary = `Icon array of ${fmtInt(n)} people: ${fmtInt(counts.tp)} with the disease test positive, ${fmtInt(counts.fn)} with the disease test negative, ${fmtInt(counts.fp)} without the disease test positive, ${fmtInt(counts.tn)} without the disease test negative.`;

  return (
    <figure className="m-0">
      <div ref={ref} className="w-full">
        <svg width={cols * cell} height={rows * cell} role="img" aria-label={summary} className="viz-mark block">
          {cats.map((c, i) => {
            const s = style[c];
            return (
              <circle
                key={i}
                cx={(i % cols) * cell + cell / 2}
                cy={Math.floor(i / cols) * cell + cell / 2}
                r={s.stroke ? r - 0.75 : r}
                fill={s.fill}
                stroke={s.stroke}
                strokeWidth={s.stroke ? 1.5 : 0}
                opacity={dim(c) ? 0.22 : 1}
              />
            );
          })}
        </svg>
      </div>
      {showLegend && (
        <figcaption className="mt-3">
          <Legend
            items={(['tp', 'fn', 'fp', 'tn'] as Cat[]).map((c) => ({
              label: `${style[c].label} (${fmtInt(counts[c])})`,
              color: c === 'fn' ? C.pos : c === 'tn' ? C.neg : style[c].fill,
              shape: c === 'fn' || c === 'tn' ? 'ring' : 'dot',
            }))}
          />
        </figcaption>
      )}
    </figure>
  );
}
