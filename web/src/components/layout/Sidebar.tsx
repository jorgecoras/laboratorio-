import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';

// Módulos activos — tienen rutas funcionales
const activeItems = [
  { to: '/dashboard',   label: 'Dashboard',       icon: '📊' },
  { to: '/comercial',   label: 'Comercial',        icon: '💼' },
  { to: '/pdf',         label: 'Diseño PDF',       icon: '📋' },
  { to: '/datos',       label: 'Datos / PDFs',     icon: '🗂️' },
  { to: '/ml',          label: 'Machine Learning', icon: '🤖' },
  { to: '/portal',      label: 'Portal',           icon: '🌐' },
  { to: '/solicitudes', label: 'Solicitudes',      icon: '📨' },
  { to: '/laboratorio', label: 'Laboratorio',      icon: '🔬' },
];

// Módulos en construcción — aparecen solo en el dashboard como accesos rápidos
export const comingSoonItems = [
  { label: 'Inventario',   icon: '📦' },
  { label: 'Compras',      icon: '🛒' },
  { label: 'Operaciones',  icon: '⚙️' },
  { label: 'Reportes',     icon: '📈' },
  { label: 'Auditoría',    icon: '🛡️' },
];

export const Sidebar = () => {
  const { user, logout } = useAuthStore();

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-slate-900 text-white">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700">
        <span className="text-2xl">🔬</span>
        <span className="font-bold text-lg tracking-tight">LaboratórioSys</span>
      </div>

      {/* Navegación activa */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="space-y-1">
          {activeItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Próximamente */}
        <div className="mt-6 pt-4 border-t border-slate-700/60">
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Próximamente
          </p>
          <div className="space-y-1">
            {comingSoonItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-600 cursor-not-allowed select-none"
              >
                <span className="opacity-40">{item.icon}</span>
                <span className="opacity-40">{item.label}</span>
                <span className="ml-auto text-[10px] bg-slate-700/50 text-slate-500 rounded px-1.5 py-0.5">
                  Soon
                </span>
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Usuario */}
      <div className="px-4 py-4 border-t border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold">
            {user?.correo?.[0]?.toUpperCase() ?? 'A'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-medium text-white truncate">{user?.correo ?? 'Admin'}</p>
            <p className="text-xs text-slate-400">Administrador</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full text-left px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          🚪 Cerrar sesión
        </button>
      </div>
    </aside>
  );
};
