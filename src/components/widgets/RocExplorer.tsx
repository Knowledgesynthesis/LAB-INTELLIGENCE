import { useState } from 'react';
import { Segmented } from '@/components/ui/Segmented';
import { Slider } from '@/components/ui/Slider';
import { Stat } from '@/components/ui/Stat';
import { DistributionChart, RocChart } from '@/components/viz/RocCharts';
import { normInv } from '@/lib/math/normal';
import { lrNegative, lrPositive, npv, ppv } from '@/lib/math/probability';
import { aucBinormal, muForAuc, operatingPoint, pointLr, youdenThreshold } from '@/lib/math/roc';
import { fmtLr, pct } from '@/lib/format';

/** Binormal test model: drag the cut-off on the distributions, read the ROC operating point. */
export function RocExplorer({ allowDual = true, showPrevalence = false }: { allowDual?: boolean; showPrevalence?: boolean }) {
  const [auc, setAuc] = useState(0.85);
  const [sd, setSd] = useState(1);
  const [t, setT] = useState(1.2);
  const [mode, setMode] = useState<'one' | 'two'>('one');
  const [low, setLow] = useState(0.2);
  const [prevalence, setPrevalence] = useState(0.1);
  const model = { mu: muForAuc(auc, sd, normInv), sd };
  const op = operatingPoint(t, model);
  const opLow = operatingPoint(Math.min(low, t), model);
  const youden = youdenThreshold(model);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Separation (AUC)" value={auc} onChange={setAuc} min={0.55} max={0.99} step={0.01} format={(v) => v.toFixed(2)} />
        <Slider label="Spread of results in disease" value={sd} onChange={setSd} min={0.6} max={1.8} step={0.05} format={(v) => `${v.toFixed(2)}×`} hint="relative to people without disease" />
      </div>
      {allowDual && (
        <Segmented
          label="Cut-offs"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'one', label: 'One cut-off' },
            { value: 'two', label: 'Rule-out + rule-in' },
          ]}
        />
      )}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 space-y-3">
          <DistributionChart model={model} threshold={t} onThreshold={setT} lowThreshold={mode === 'two' ? Math.min(low, t) : undefined} />
          <Slider label={mode === 'two' ? 'Rule-in cut-off' : 'Cut-off'} value={t} onChange={setT} min={-2} max={4} step={0.05} format={(v) => v.toFixed(2)} />
          {mode === 'two' && <Slider label="Rule-out cut-off" value={Math.min(low, t)} onChange={setLow} min={-3} max={t} step={0.05} format={(v) => v.toFixed(2)} />}
        </div>
        <RocChart model={model} threshold={t} lowThreshold={mode === 'two' ? Math.min(low, t) : undefined} />
      </div>
      {mode === 'one' ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Sensitivity" value={pct(op.sensitivity)} />
          <Stat label="Specificity" value={pct(op.specificity)} />
          <Stat label="LR+ / LR−" value={`${fmtLr(lrPositive(op.sensitivity, op.specificity))} / ${fmtLr(lrNegative(op.sensitivity, op.specificity))}`} />
          <Stat label="LR of a result at the cut-off" value={fmtLr(pointLr(t, model))} sub="= slope of the ROC curve here" />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Rule-out zone (below lower cut-off)" value={`Sn ${pct(opLow.sensitivity)}`} sub={`LR− ${fmtLr(lrNegative(opLow.sensitivity, opLow.specificity))}; ${pct(opLow.specificity)} of non-diseased ruled out`} />
          <Stat label="Observe zone" value={pct(op.specificity - opLow.specificity)} sub="of people without disease need repeat testing" />
          <Stat label="Rule-in zone (above upper cut-off)" value={`Sp ${pct(op.specificity)}`} sub={`LR+ ${fmtLr(lrPositive(op.sensitivity, op.specificity))}`} />
        </div>
      )}
      {showPrevalence && mode === 'one' && (
        <div className="grid items-end gap-3 sm:grid-cols-3">
          <Slider label="Prevalence in your setting" value={prevalence} onChange={setPrevalence} min={0.005} max={0.8} log format={(v) => pct(v)} />
          <Stat label="PPV at this cut-off" value={pct(ppv(prevalence, op.sensitivity, op.specificity))} />
          <Stat label="NPV at this cut-off" value={pct(npv(prevalence, op.sensitivity, op.specificity))} />
        </div>
      )}
      <p className="text-sm text-ink-2">
        Model AUC {aucBinormal(model).toFixed(2)}. The cut-off that maximises sensitivity + specificity (Youden) sits at {youden.threshold.toFixed(2)} — but the best
        cut-off for a decision depends on the costs of each error, not on Youden.
      </p>
    </div>
  );
}
