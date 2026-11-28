import type { ClientPortalMessage } from '../../api/client-portal.api';

interface MensajesSectionProps {
  mensajes: ClientPortalMessage[];
}

export const MensajesSection = ({ mensajes }: MensajesSectionProps) => (
  <section className="space-y-4">
    <div>
      <h2 className="text-xl font-bold">Mensajes</h2>
      <p className="text-sm text-slate-500">Conversaciones asociadas a tus solicitudes.</p>
    </div>
    {mensajes.length === 0 ? (
      <p className="rounded-xl bg-white p-5 text-sm text-slate-500">No hay mensajes todavía.</p>
    ) : (
      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
        {mensajes.map((item) => (
          <div key={item.id_mensaje} className={`max-w-3xl rounded-xl p-3 text-sm ${item.id_usuario_cliente ? 'ml-auto bg-blue-50' : 'bg-slate-50'}`}>
            <div className="flex justify-between gap-4 text-xs text-slate-500">
              <span>{item.admin?.correo ?? item.usuario_cliente?.correo ?? 'Laboratorio'}</span>
              <span>{new Date(item.creado_en).toLocaleString()}</span>
            </div>
            <p className="mt-1 whitespace-pre-wrap text-slate-800">{item.contenido}</p>
          </div>
        ))}
      </div>
    )}
  </section>
);
