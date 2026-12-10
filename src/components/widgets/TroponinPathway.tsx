import { useId, useState } from 'react';
import { Segmented } from '@/components/ui/Segmented';
import { StatusBox } from '@/components/ui/Status';
import { classifyTroponin, troponinAssays, type TroponinAssay } from '@/lib/pathways';

const inputClass =
  'tnum h-11 w-full rounded-lg border border-line bg-card px-3 text-ink focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent';

/** ESC 0/1-h hs-troponin algorithm, interactive. */
export function TroponinPathway() {
  const id = useId();
  const [assayId, setAssayId] = useState<TroponinAssay['id']>('tnt-elecsys');
  const [t0, setT0] = useState('7');
  const [t1, setT1] = useState('8');
  const [onset, setOnset] = useState<'late' | 'early'>('late');
  const assay = troponinAssays.find((a) => a.id === assayId) ?? troponinAssays[0];
  const v0 = Number(t0.replace(',', '.'));
  const v1 = t1.trim() === '' ? null : Number(t1.replace(',', '.'));
  const valid = t0.trim() !== '' && Number.isFinite(v0) && v0 >= 0 && (v1 === null || (Number.isFinite(v1) && v1 >= 0));
  const result = valid ? classifyTroponin(assay, v0, v1, onset === 'late') : null;
  return (
    <div className="space-y-4">
      <Segmented label="Assay" value={assayId} onChange={setAssayId} options={troponinAssays.map((a) => ({ value: a.id, label: a.name }))} />
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-0`} className="text-sm font-medium text-ink">
            0-h troponin (ng/L)
          </label>
          <input id={`${id}-0`} inputMode="decimal" value={t0} onChange={(e) => setT0(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${id}-1`} className="text-sm font-medium text-ink">
            1-h troponin (ng/L, optional)
          </label>
          <input id={`${id}-1`} inputMode="decimal" value={t1} onChange={(e) => setT1(e.target.value)} className={inputClass} />
        </div>
        <Segmented
          label="Chest pain began"
          value={onset}
          onChange={setOnset}
          options={[
            { value: 'late', label: '> 3 h ago' },
            { value: 'early', label: '≤ 3 h ago' },
          ]}
        />
      </div>
      {result ? (
        <StatusBox tone={result.tone} title={result.title}>
          {result.reason}
        </StatusBox>
      ) : (
        <p className="text-sm text-ink-2">Enter a 0-hour value.</p>
      )}
      <p className="text-xs text-ink-2">
        {assay.name} cut-offs: very low &lt;{assay.veryLow}; low &lt;{assay.low} with 1-h change &lt;{assay.noDelta}; high ≥{assay.high} or 1-h change ≥
        {assay.delta} ng/L. Applies only with a non-diagnostic ECG and alongside clinical assessment; use the algorithm validated for your
        laboratory’s assay.
      </p>
    </div>
  );
}
