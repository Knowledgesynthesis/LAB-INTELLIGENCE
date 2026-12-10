import { Activity, Equal } from 'lucide-react';
import { useId, useState } from 'react';
import { Segmented } from '@/components/ui/Segmented';
import { Slider } from '@/components/ui/Slider';
import { Stat } from '@/components/ui/Stat';
import { biovar } from '@/data/biovar';
import { fmtNum, lowerFirst } from '@/lib/format';
import { indexOfIndividuality, percentChange, rcv, rcvLogNormal } from '@/lib/math/variation';

const inputClass =
  'tnum h-11 w-full rounded-lg border border-line bg-card px-3 text-ink focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent';

function parse(v: string): number {
  return Number(v.replace(',', '.'));
}

/** Reference change value calculator using published biological variation. */
export function RcvCalculator({ initialAnalyte = 'creat' }: { initialAnalyte?: string }) {
  const id = useId();
  const [analyteId, setAnalyteId] = useState(initialAnalyte);
  const analyte = biovar.find((b) => b.id === analyteId) ?? biovar[0];
  const [cva, setCva] = useState(Math.round(analyte.cvi * 0.5 * 10) / 10);
  const [first, setFirst] = useState('80');
  const [second, setSecond] = useState('92');
  const [sided, setSided] = useState<'two' | 'one'>('two');
  const z = sided === 'two' ? 1.96 : 1.65;

  const a = parse(first);
  const b = parse(second);
  const valid = Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > 0;
  const change = valid ? percentChange(a, b) : NaN;
  const sym = rcv(cva, analyte.cvi, z);
  const ln = rcvLogNormal(cva, analyte.cvi, z);
  const limit = change >= 0 ? ln.up : ln.down;
  const significant = valid && (change >= 0 ? change > ln.up : change < ln.down);
  const ii = indexOfIndividuality(analyte.cvi, analyte.cvg);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-a`} className="text-sm font-medium text-ink">
            Analyte
          </label>
          <select
            id={`${id}-a`}
            value={analyteId}
            onChange={(e) => {
              const next = biovar.find((x) => x.id === e.target.value) ?? biovar[0];
              setAnalyteId(next.id);
              setCva(Math.round(next.cvi * 0.5 * 10) / 10);
            }}
            className={inputClass}
          >
            {biovar.map((x) => (
              <option key={x.id} value={x.id}>
                {x.analyte} (CVI {fmtNum(x.cvi, 2)}%)
              </option>
            ))}
          </select>
        </div>
        <Slider
          label="Analytical CV (your lab)"
          value={cva}
          onChange={setCva}
          min={0.2}
          max={15}
          step={0.1}
          format={(v) => `${v.toFixed(1)}%`}
          hint={`Default = desirable imprecision (½ × CVI = ${fmtNum(analyte.cvi / 2, 2)}%). Use your laboratory’s figure.`}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-1`} className="text-sm font-medium text-ink">
            First result
          </label>
          <input id={`${id}-1`} inputMode="decimal" value={first} onChange={(e) => setFirst(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${id}-2`} className="text-sm font-medium text-ink">
            Second result
          </label>
          <input id={`${id}-2`} inputMode="decimal" value={second} onChange={(e) => setSecond(e.target.value)} className={inputClass} />
        </div>
        <Segmented
          label="Question"
          value={sided}
          onChange={setSided}
          options={[
            { value: 'two', label: 'Any change' },
            { value: 'one', label: 'A rise (or fall)' },
          ]}
        />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Change" value={valid ? `${change > 0 ? '+' : ''}${fmtNum(change)}%` : '—'} />
        <Stat label="RCV (classic)" value={`±${fmtNum(sym)}%`} sub={`√2 × ${z} × √(CVA² + CVI²)`} />
        <Stat label="RCV (log-normal)" value={`+${fmtNum(ln.up)}% / ${fmtNum(ln.down)}%`} sub="rises must be larger than falls" />
        <Stat label="Index of individuality" value={fmtNum(ii, 2)} sub={ii < 0.6 ? 'Low: reference interval hides personal change' : ii > 1.4 ? 'High: reference interval works well' : 'Intermediate'} />
      </div>
      <div role="status" aria-live="polite" className="flex items-start gap-3 rounded-xl border border-line bg-sunken p-4">
        {significant ? <Activity aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" /> : <Equal aria-hidden className="mt-0.5 size-5 shrink-0 text-ink-2" />}
        <p className="text-[0.98rem] text-ink">
          {!valid ? (
            'Enter two positive results.'
          ) : significant ? (
            <>
              <strong>Likely a real change.</strong> {fmtNum(Math.abs(change))}% exceeds the {fmtNum(Math.abs(limit))}% needed for {lowerFirst(analyte.analyte)} at{' '}
              {sided === 'two' ? '95% (two-sided)' : '95% (one-sided)'} — even if both results are inside the reference interval.
            </>
          ) : (
            <>
              <strong>Compatible with noise.</strong> A {fmtNum(Math.abs(change))}% change is smaller than the {fmtNum(Math.abs(limit))}% expected from biological and
              analytical variation alone.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
