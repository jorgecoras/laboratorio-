import type { AuditoriaEvento } from '../../../types/auditoria';

type AuditoriaEventTableProps = {
  eventos: AuditoriaEvento[];
};

export const AuditoriaEventTable = ({ eventos }: AuditoriaEventTableProps) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <table className="min-w-full text-left text-sm">
      <thead className="bg-slate-50 text-slate-600">
        <tr>
          <th className="px-4 py-3">Acción</th>
          <th className="px-4 py-3">Tabla</th>
          <th className="px-4 py-3">Admin</th>
          <th className="px-4 py-3">IP</th>
          <th className="px-4 py-3">Fecha</th>
        </tr>
      </thead>
      <tbody>
        {eventos.map((item) => (
          <tr key={item.id_evento} className="border-t border-slate-200">
            <td className="px-4 py-3 font-medium text-slate-700">{item.accion}</td>
            <td className="px-4 py-3">{item.tabla ?? '-'}</td>
            <td className="px-4 py-3">{item.admin?.correo ?? item.id_admin ?? '-'}</td>
            <td className="px-4 py-3">{item.ip ?? '-'}</td>
            <td className="px-4 py-3">{new Date(item.creado_en).toLocaleString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
