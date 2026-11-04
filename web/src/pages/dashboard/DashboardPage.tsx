import { useAuthStore } from '../../store/auth.store';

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

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Bienvenido, {user?.correo?.split('@')[0] ?? 'Admin'} 👋
        </h1>
        <p className="text-slate-500 mt-1">Resumen general del sistema</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard label="Cotizaciones activas" value="—" icon="💼" color="bg-blue-50" />
        <StatCard label="Órdenes en proceso" value="—" icon="⚙️" color="bg-amber-50" />
        <StatCard label="Informes pendientes" value="—" icon="🔬" color="bg-green-50" />
        <StatCard label="Predicciones ML" value="—" icon="🤖" color="bg-purple-50" />
      </div>

      {/* Placeholder módulos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Actividad reciente</h3>
          <div className="text-sm text-slate-400 text-center py-8">
            Los datos aparecerán cuando haya actividad en el sistema.
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-700 mb-4">Estado del inventario</h3>
          <div className="text-sm text-slate-400 text-center py-8">
            Conecta los módulos de inventario para ver el estado.
          </div>
        </div>
      </div>
    </div>
  );
};
