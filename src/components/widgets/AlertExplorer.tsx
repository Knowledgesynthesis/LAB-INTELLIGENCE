import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { Stat } from '@/components/ui/Stat';
import { Legend } from '@/components/viz/chart';
import { C, useWidth } from '@/components/viz/scales';
import { fmtNum, pct } from '@/lib/format';
import { cn } from '@/lib/cn';
import { alertMetrics } from '@/lib/math/alerts';

interface Preset {
  id: string;
  label: string;
  prevalence: number;
  sensitivity: number;
  specificity: number;
}

const presets: Preset[] = [
  { id: 'esm', label: 'Sepsis model at its alert threshold (2021 validation)', prevalence: 0.07, sensitivity: 0.33, specificity: 0.83 },
  { id: 'better', label: 'Hypothetical better model', prevalence: 0.07, sensitivity: 0.8, specificity: 0.95 },
  { id: 'rare', label: 'Rare event, 90/90 model', prevalence: 0.01, sensitivity: 0.9, specificity: 0.9 },
];

function AlertGrid({ ppv }: { ppv: number }) {
  const [ref, width] = useWidth<HTMLDivElement>(300);
  const cols = 20;
  const cell = Math.min(22, width / cols);
  const nTrue = Math.round(ppv * 100);
  return (
    <div ref={ref} className="w-full">
      <svg width={cols * cell} height={5 * cell} role="img" aria-label={`Of every 100 alerts, ${nTrue} are true and ${100 - nTrue} are false.`} className="viz-mark block">
        {Array.from({ length: 100 }, (_, i) => (
          <circle key={i} cx={(i % cols) * cell + cell / 2} cy={Math.floor(i / cols) * cell + cell / 2} r={cell * 0.38} fill={i < nTrue ? C.pos : C.neg} />
        ))}
      </svg>
      <div className="mt-2">
        <Legend
          items={[
            { label: `True alert (${nTrue})`, color: C.pos },
            { label: `False alert (${100 - nTrue})`, color: C.neg },
          ]}
        />
      </div>
    </div>
  );
}

/** How prevalence, sensitivity and specificity translate into alert burden. */
export function AlertExplorer() {
  const [n, setN] = useState(200);
  const [prevalence, setPrevalence] = useState(0.07);
  const [sensitivity, setSensitivity] = useState(0.33);
  const [specificity, setSpecificity] = useState(0.83);
  const m = alertMetrics(n, prevalence, sensitivity, specificity);
  const apply = (p: Preset) => {
    setPrevalence(p.prevalence);
    setSensitivity(p.sensitivity);
    setSpecificity(p.specificity);
  };
  const active = presets.find((p) => p.prevalence === prevalence && p.sensitivity === sensitivity && p.specificity === specificity)?.id;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Presets">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => apply(p)}
            aria-pressed={active === p.id}
            className={cn(
              'min-h-9 rounded-full border px-3 py-1.5 text-sm transition-colors',
              active === p.id ? 'border-accent bg-accent-soft font-medium text-ink' : 'border-line bg-card text-ink-2 hover:text-ink',
            )}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Patients assessed per day" value={n} onChange={setN} min={10} max={2000} log format={(v) => fmtNum(v, 0)} />
        <Slider label="Prevalence of the condition" value={prevalence} onChange={setPrevalence} min={0.002} max={0.4} log format={(v) => pct(v)} />
        <Slider label="Sensitivity" value={sensitivity} onChange={setSensitivity} min={0.05} max={0.99} step={0.01} format={(v) => pct(v)} />
        <Slider label="Specificity" value={specificity} onChange={setSpecificity} min={0.5} max={0.999} step={0.001} format={(v) => pct(v)} />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Alerts per day" value={fmtNum(m.alerts, m.alerts < 10 ? 1 : 0)} />
        <Stat label="PPV" value={pct(m.ppv)} sub={Number.isFinite(m.perTrue) ? `${fmtNum(m.perTrue, 1)} alerts per true case` : 'no true alerts'} />
        <Stat label="True alerts per day" value={fmtNum(m.trueAlerts, 1)} swatch={C.pos} />
        <Stat label="Cases missed per day" value={fmtNum(m.missed, 1)} sub="no alert despite the condition" />
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-ink">Every 100 alerts</p>
        <AlertGrid ppv={m.ppv} />
      </div>
    </div>
  );
}
