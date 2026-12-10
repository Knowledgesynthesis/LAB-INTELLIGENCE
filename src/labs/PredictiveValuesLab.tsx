import { PredictiveExplorer } from '@/components/widgets/PredictiveExplorer';
import { TableExplorer } from '@/components/widgets/TableExplorer';

export default function PredictiveValuesLab() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-line bg-card p-5">
        <PredictiveExplorer />
      </section>
      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="mb-1 text-lg font-semibold text-ink">The 2×2 table behind it</h2>
        <p className="mb-4 text-sm text-ink-2">Select a measure to see which cells it uses.</p>
        <TableExplorer />
      </section>
    </div>
  );
}
