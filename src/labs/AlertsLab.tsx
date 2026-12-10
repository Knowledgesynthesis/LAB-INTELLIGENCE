import { AlertExplorer } from '@/components/widgets/AlertExplorer';
import { CalibrationDemo } from '@/components/widgets/CalibrationDemo';

export default function AlertsLab() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="mb-3 text-lg font-semibold text-ink">Alert burden</h2>
        <AlertExplorer />
      </section>
      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="mb-3 text-lg font-semibold text-ink">Calibration</h2>
        <CalibrationDemo />
      </section>
    </div>
  );
}
