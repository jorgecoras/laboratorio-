export type ModuleSummaryItem = {
  label: string;
  value: string | number;
  valueClassName?: string;
};

type ModuleSummaryCardsProps = {
  items: readonly ModuleSummaryItem[];
  columnsClassName?: string;
};

export const ModuleSummaryCards = ({
  items,
  columnsClassName = 'grid-cols-2 md:grid-cols-4',
}: ModuleSummaryCardsProps) => (
  <section className={`grid gap-4 ${columnsClassName}`} aria-label="Resumen del módulo">
    {items.map((item) => (
      <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-sm text-slate-500">{item.label}</div>
        <div className={`mt-2 text-2xl font-bold ${item.valueClassName ?? 'text-slate-800'}`}>{item.value}</div>
      </div>
    ))}
  </section>
);
