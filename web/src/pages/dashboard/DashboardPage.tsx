import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../../api/dashboard.api';
import { useAuthStore } from '../../store/auth.store';
import { comingSoonItems } from '../../components/layout/Sidebar';

const StatCard = ({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: string;
  color: string;
}) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
    <div className="flex items-center justify-between mb-4">
      <span className="text-sm font-medium text-slate-500">{label}</span>
      <span className={`text-2xl p-2 rounded-lg ${color}`}>{icon}</span>
    </div>
    <p className="text-3xl font-bold text-slate-800">{value}</p>
  </div>
);

export const DashboardPage = () => {
  const user = useAuthStore((s) => s.user);
  const { data: overview, isLoading } = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: dashboardApi.getOverview,
  });

  const stats = useMemo(
    () => ({
      cotizaciones: overview?.portal?.cotizaciones ?? 0,
      ordenes: overview?.operacion?.ordenes ?? 0,
      informes: overview?.laboratorio?.informes ?? 0,
      predicciones: overview?.ml?.predicciones ?? 0,
      reportes: overview?.reportes?.reportes ?? 0,
      modelos: overview?.ml?.modelos ?? 0,
      eventos: overview?.auditoria?.totalEventos ?? 0,
    }),
    [overview]
  );

  const actividadReciente = overview?.auditoria?.accionesRecientes ?? [];

  const summaryModules = [
    {
      key: 'portal',
      label: 'Portal cliente',
      value: overview?.portal?.total ?? 0,
      target: 50,
      tone: 'bg-cyan-50 text-cyan-700',
      icon: '🌐',
      helper: `${overview?.portal?.cotizaciones ?? 0} cotizaciones`,
    },
    {
      key: 'operacion',
      label: 'Operación',
      value: overview?.operacion?.ordenes ?? 0,
      target: 25,
      tone: 'bg-amber-50 text-amber-700',
      icon: '⚙️',
      helper: `${overview?.operacion?.costos ?? 0} costo real acumulado`,
    },
    {
      key: 'laboratorio',
      label: 'Laboratorio',
      value: overview?.laboratorio?.total_registros ?? 0,
      target: 120,
      tone: 'bg-emerald-50 text-emerald-700',
      icon: '🔬',
      helper: `${overview?.laboratorio?.informes ?? 0} informes`,
    },
    {
      key: 'ml',
      label: 'Machine Learning',
      value: overview?.ml?.total ?? 0,
      target: 60,
      tone: 'bg-violet-50 text-violet-700',
      icon: '🤖',
      helper: `${overview?.ml?.modelos ?? 0} modelos activos`,
    },
  ];

  const healthIndex = Math.min(
    100,
    Math.round(
      summaryModules.reduce((acc, item) => acc + Math.min(100, (item.value / Math.max(item.target, 1)) * 100), 0) /
        summaryModules.length
    )
  );

  const alerts = [
    ...(stats.cotizaciones === 0 ? ['Sin cotizaciones enviadas en el portal.'] : []),
    ...(stats.ordenes === 0 ? ['Todavía no hay órdenes de servicio registradas.'] : []),
    ...(stats.modelos === 0 ? ['Falta definir modelos o datasets en ML.'] : []),
    ...(stats.eventos === 0 ? ['No hay eventos de auditoría recientes.'] : []),
  ];

  return (
    <div className="p-8">
      <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Bienvenido, {user?.correo?.split('@')[0] ?? 'Admin'} 👋
          </h1>
          <p className="text-slate-500 mt-1">Resumen general del sistema</p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900 shadow-sm">
          <span className="font-semibold">Salud operativa:</span> {isLoading ? '…' : `${healthIndex}%`}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard label="Cotizaciones activas" value={isLoading ? '…' : stats.cotizaciones} icon="💼" color="bg-blue-50" />
        <StatCard label="Órdenes registradas" value={isLoading ? '…' : stats.ordenes} icon="⚙️" color="bg-amber-50" />
        <StatCard label="Informes" value={isLoading ? '…' : stats.informes} icon="🔬" color="bg-green-50" />
        <StatCard label="Predicciones ML" value={isLoading ? '…' : stats.predicciones} icon="🤖" color="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.3fr_0.7fr] gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-700">Estado por módulo</h3>
            <span className="text-xs font-medium text-slate-500">Indicador operativo</span>
          </div>

          <div className="space-y-4">
            {summaryModules.map((module) => {
              const progress = Math.min(100, Math.round((module.value / Math.max(module.target, 1)) * 100));

              return (
                <div key={module.key} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${module.tone}`}>
                        {module.icon}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-700">{module.label}</p>
                        <p className="text-xs text-slate-500">{module.helper}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-slate-800">{module.value}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-slate-900" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Recomendaciones operativas</h3>

          {alerts.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              Todo está en línea. No se requieren acciones inmediatas.
            </div>
          ) : (
            <ul className="space-y-3">
              {alerts.map((alert, index) => (
                <li key={`${alert}-${index}`} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                  {alert}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Actividad reciente</h3>
          {actividadReciente.length === 0 ? (
            <div className="text-sm text-slate-400 text-center py-8">No hay actividad reciente registrada.</div>
          ) : (
            <ul className="space-y-3">
              {actividadReciente.slice(0, 5).map((evento) => (
                <li key={evento.id_evento} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-slate-700">{evento.accion}</span>
                    <span className="text-[11px] text-slate-500">{evento.tabla ?? 'General'}</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {evento.correo_admin ?? 'Sistema'} · {new Date(evento.creado_en).toLocaleString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Estado operativo</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-sm text-slate-600">Reportes generados</span>
              <strong className="text-slate-800">{stats.reportes}</strong>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-sm text-slate-600">Fuentes históricas</span>
              <strong className="text-slate-800">{overview?.datos?.fuentes ?? 0}</strong>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-sm text-slate-600">Modelos ML</span>
              <strong className="text-slate-800">{stats.modelos}</strong>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
              <span className="text-sm text-slate-600">Total de eventos</span>
              <strong className="text-slate-800">{stats.eventos}</strong>
            </div>
          </div>
        </div>
      </div>
      {/* Módulos próximamente */}
      <div className="mt-6 bg-white rounded-xl p-6 shadow-sm border border-slate-100">
        <h3 className="font-semibold text-slate-700 mb-1">Módulos en desarrollo</h3>
        <p className="text-xs text-slate-400 mb-5">Estas funcionalidades estarán disponibles próximamente.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {comingSoonItems.map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-100 bg-slate-50 cursor-not-allowed opacity-50 select-none"
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="text-xs font-medium text-slate-500 text-center">{item.label}</span>
              <span className="text-[10px] bg-slate-200 text-slate-400 rounded-full px-2 py-0.5">Soon</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
