import { useState } from 'react';
import { Segmented } from '@/components/ui/Segmented';
import { Slider } from '@/components/ui/Slider';
import { IconArray } from '@/components/viz/IconArray';
import { naturalFrequencies, ppv } from '@/lib/math/probability';
import { fmtInt, pct } from '@/lib/format';

interface Props {
  prevalence?: number;
  sensitivity?: number;
  specificity?: number;
}

/** Prevalence / sensitivity / specificity sliders driving a 100- or 1,000-person icon array. */
export function FrequencyExplorer({ prevalence = 0.01, sensitivity = 0.9, specificity = 0.91 }: Props) {
  const [prev, setPrev] = useState(prevalence);
  const [sn, setSn] = useState(sensitivity);
  const [sp, setSp] = useState(specificity);
  const [n, setN] = useState<'100' | '1000'>('1000');
  const [focus, setFocus] = useState<'positives' | 'none'>('positives');
  const counts = naturalFrequencies(Number(n), prev, sn, sp);
  const positives = counts.tp + counts.fp;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label="Prevalence" value={prev} onChange={setPrev} min={0.001} max={0.5} log format={(v) => pct(v)} />
        <Slider label="Sensitivity" value={sn} onChange={setSn} min={0.5} max={1} step={0.01} format={(v) => pct(v, 0)} />
        <Slider label="Specificity" value={sp} onChange={setSp} min={0.5} max={0.999} step={0.001} format={(v) => pct(v, 1)} />
      </div>
      <div className="flex flex-wrap gap-4">
        <Segmented
          label="People shown"
          value={n}
          onChange={setN}
          options={[
            { value: '100', label: '100 people' },
            { value: '1000', label: '1,000 people' },
          ]}
        />
        <Segmented
          label="Highlight"
          value={focus}
          onChange={setFocus}
          options={[
            { value: 'positives', label: 'Positive results' },
            { value: 'none', label: 'Everyone' },
          ]}
        />
      </div>
      <IconArray counts={counts} highlight={focus} />
      <p className="rounded-xl bg-sunken px-4 py-3 text-[0.98rem] text-ink">
        <span className="tnum font-semibold">{fmtInt(positives)}</span> of {fmtInt(Number(n))} people test positive;{' '}
        <span className="tnum font-semibold">{fmtInt(counts.tp)}</span> of them have the disease. Chance that a positive result is a true positive (PPV):{' '}
        <span className="tnum font-semibold">{pct(ppv(prev, sn, sp))}</span>
        {Number(n) * prev < 1 && <span className="text-ink-2"> — fewer than one person in this group has the disease; try 1,000 people.</span>}
      </p>
    </div>
  );
}
