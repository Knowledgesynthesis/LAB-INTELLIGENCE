import { useId, useState } from 'react';
import { Segmented } from '@/components/ui/Segmented';
import { Slider } from '@/components/ui/Slider';
import { StatusBox } from '@/components/ui/Status';
import { cn } from '@/lib/cn';
import { pePathway, percItems, yearsItems, type DimerRule, type Gestalt } from '@/lib/pathways';

function Checklist({ legend, items, checked, onToggle }: { legend: string; items: readonly string[]; checked: boolean[]; onToggle: (i: number) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-ink">{legend}</legend>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {items.map((label, i) => (
          <label
            key={label}
            className={cn(
              'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors',
              checked[i] ? 'border-accent bg-accent-soft text-ink' : 'border-line bg-card text-ink-2 hover:text-ink',
            )}
          >
            <input type="checkbox" checked={checked[i]} onChange={() => onToggle(i)} className="size-4 accent-accent" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Step-through of the 2026 PE diagnostic pathway. */
export function PePathway() {
  const id = useId();
  const [gestalt, setGestalt] = useState<Gestalt>('low');
  const [perc, setPerc] = useState<boolean[]>(() => percItems.map((_, i) => i === 4));
  const [rule, setRule] = useState<DimerRule>('years');
  const [years, setYears] = useState<boolean[]>(() => yearsItems.map(() => false));
  const [age, setAge] = useState(34);
  const [dimer, setDimer] = useState('430');
  const percPositive = perc.filter(Boolean).length;
  const yearsCount = years.filter(Boolean).length;
  const dimerValue = dimer.trim() === '' || !Number.isFinite(Number(dimer)) ? null : Number(dimer);
  const result = pePathway({ gestalt, percPositive, rule, yearsCount, age, dimer: dimerValue });
  const showPerc = gestalt === 'low';
  const showDimer = gestalt !== 'high' && !(gestalt === 'low' && percPositive === 0);
  const toggle = (setter: typeof setPerc) => (i: number) => setter((xs) => xs.map((v, j) => (j === i ? !v : v)));

  return (
    <div className="space-y-5">
      <Segmented
        label="1. Clinical probability (gestalt or a validated score)"
        value={gestalt}
        onChange={setGestalt}
        options={[
          { value: 'low', label: 'Low (<15%)' },
          { value: 'intermediate', label: 'Intermediate (15–50%)' },
          { value: 'high', label: 'High (>50%)' },
        ]}
      />
      {showPerc && <Checklist legend={`2. PERC — tick any that are present (${percPositive} of 8)`} items={percItems} checked={perc} onToggle={toggle(setPerc)} />}
      {showDimer && (
        <div className="space-y-4 rounded-xl border border-line bg-sunken/60 p-4">
          <Segmented
            label={`${showPerc ? '3' : '2'}. D-dimer threshold`}
            value={rule}
            onChange={setRule}
            options={[
              { value: 'years', label: 'YEARS' },
              { value: 'age', label: 'Age-adjusted' },
            ]}
          />
          {rule === 'years' ? (
            <Checklist legend={`YEARS items present (${yearsCount} of 3)`} items={yearsItems} checked={years} onToggle={toggle(setYears)} />
          ) : (
            <Slider label="Age" value={age} onChange={setAge} min={18} max={95} step={1} format={(v) => `${v} years`} />
          )}
          <div className="max-w-xs">
            <label htmlFor={`${id}-dd`} className="text-sm font-medium text-ink">
              D-dimer (ng/mL FEU)
            </label>
            <input
              id={`${id}-dd`}
              inputMode="numeric"
              value={dimer}
              onChange={(e) => setDimer(e.target.value)}
              className="tnum h-11 w-full rounded-lg border border-line bg-card px-3 text-ink focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent"
            />
          </div>
        </div>
      )}
      <StatusBox tone={result.tone} title={result.title}>
        {result.reason}
      </StatusBox>
    </div>
  );
}
