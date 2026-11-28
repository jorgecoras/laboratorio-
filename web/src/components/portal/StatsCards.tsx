interface StatsCardsProps {
  solicitudes: number;
  cotizaciones: number;
  mensajes: number;
  entregas: number;
}

export const StatsCards = ({ solicitudes, cotizaciones, mensajes, entregas }: StatsCardsProps) => {
  const stats: Array<[string, number]> = [
    ['Solicitudes', solicitudes],
    ['Cotizaciones', cotizaciones],
    ['Mensajes', mensajes],
    ['Informes entregados', entregas],
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(([label, count]) => (
        <article key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{count}</p>
        </article>
      ))}
    </section>
  );
};
