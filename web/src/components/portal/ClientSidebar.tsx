import { useAuthStore } from '../../store/auth.store';

export type PortalVista = 'resumen' | 'cotizaciones' | 'solicitudes' | 'informes' | 'mensajes';

interface ClientSidebarProps {
  vista: PortalVista;
  onChange: (vista: PortalVista) => void;
  counts: {
    cotizaciones: number;
    solicitudes: number;
    informes: number;
    mensajes: number;
  };
  razonSocial?: string;
  correo?: string;
  onLogout: () => void;
}

const navItems: Array<{ value: PortalVista; label: string; icon: string; countKey?: keyof ClientSidebarProps['counts'] }> = [
  { value: 'resumen',      label: 'Resumen',      icon: '📊' },
  { value: 'cotizaciones', label: 'Cotizaciones', icon: '🧾', countKey: 'cotizaciones' },
  { value: 'solicitudes',  label: 'Solicitudes',  icon: '📨', countKey: 'solicitudes' },
  { value: 'informes',     label: 'Informes',     icon: '📄', countKey: 'informes' },
  { value: 'mensajes',     label: 'Mensajes',     icon: '💬', countKey: 'mensajes' },
];

export const ClientSidebar = ({ vista, onChange, counts, razonSocial, correo, onLogout }: ClientSidebarProps) => {
  const user = useAuthStore((state) => state.user);

  return (
    <aside className="hidden md:flex sticky top-0 flex-col w-64 h-screen bg-slate-900 text-white shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700">
        <span className="text-2xl">🔬</span>
        <div>
          <span className="font-bold text-lg tracking-tight block leading-tight">ROCAP S.A.C</span>
          <span className="text-[11px] text-slate-400 uppercase tracking-wider">Portal de cliente</span>
        </div>
      </div>

      {/* Navegación */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Mi portal
        </p>
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = vista === item.value;
            const count = item.countKey ? counts[item.countKey] : 0;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onChange(item.value)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span>{item.icon}</span>
                <span className="flex-1 text-left">{item.label}</span>
                {count > 0 && (
                  <span className={`text-[11px] font-semibold rounded-full px-2 py-0.5 ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Usuario */}
      <div className="px-4 py-4 border-t border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold shrink-0">
            {(razonSocial ?? correo ?? user?.correo)?.[0]?.toUpperCase() ?? 'C'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-medium text-white truncate">{razonSocial ?? correo ?? user?.correo ?? 'Cliente'}</p>
            <p className="text-xs text-slate-400">Cliente</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full text-left px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          🚪 Cerrar sesión
        </button>
      </div>
    </aside>
  );
};
