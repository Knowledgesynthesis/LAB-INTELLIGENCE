import { useId } from 'react';
import { cn } from '@/lib/cn';

interface SliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  /** logarithmic track (e.g. likelihood ratios); min and max must be > 0 */
  log?: boolean;
  format?: (value: number) => string;
  hint?: string;
  className?: string;
}

/** Labelled range input with a live value read-out. Works with keyboard and touch. */
export function Slider({ label, value, onChange, min, max, step, log, format, hint, className }: SliderProps) {
  const id = useId();
  const toPos = (v: number) => (log ? Math.log10(v) : v);
  const fromPos = (p: number) => (log ? 10 ** p : p);
  const display = format ? format(value) : String(value);
  return (
    <div className={cn('min-w-0', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        <output htmlFor={id} className="tnum text-sm font-semibold text-ink">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={toPos(min)}
        max={toPos(max)}
        step={log ? 0.01 : (step ?? 1)}
        value={toPos(value)}
        aria-valuetext={display}
        onChange={(e) => {
          const raw = fromPos(Number(e.target.value));
          onChange(log ? Number(raw.toPrecision(3)) : raw);
        }}
      />
      {hint && <p className="text-xs text-ink-2">{hint}</p>}
    </div>
  );
}
