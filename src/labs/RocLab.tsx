import { RocExplorer } from '@/components/widgets/RocExplorer';

export default function RocLab() {
  return (
    <section className="rounded-2xl border border-line bg-card p-5">
      <RocExplorer showPrevalence />
    </section>
  );
}
