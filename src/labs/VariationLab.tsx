import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { MultiplicityChart } from '@/components/viz/MultiplicityChart';
import { RcvCalculator } from '@/components/widgets/RcvCalculator';
import { RegressionToMean } from '@/components/widgets/RegressionToMean';

export default function VariationLab() {
  const [n, setN] = useState(14);
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="mb-3 text-lg font-semibold text-ink">Reference change value</h2>
        <RcvCalculator />
      </section>
      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="mb-3 text-lg font-semibold text-ink">How many “abnormal” results should a healthy person have?</h2>
        <div className="space-y-3">
          <Slider label="Tests in the panel" value={n} onChange={setN} min={1} max={30} step={1} format={(v) => `${v}`} />
          <MultiplicityChart n={n} />
        </div>
      </section>
      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="mb-3 text-lg font-semibold text-ink">Regression to the mean</h2>
        <RegressionToMean />
      </section>
    </div>
  );
}
