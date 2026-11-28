import { useState } from 'react';
import type { ClientPortalRequest } from '../../api/client-portal.api';
import { ModalForm } from '../ui/ModalForm';
import { fieldClass } from './portal.utils';

export interface ClientMessagePayload {
  id_solicitud: string;
  contenido: string;
}

interface SolicitudesSectionProps {
  solicitudes: ClientPortalRequest[];
  onSendMessage: (payload: ClientMessagePayload) => Promise<unknown>;
  isPending: boolean;
  error: Error | null;
  onModalClose: () => void;
}

const estadoBadgeClass = (estado: string) =>
  estado === 'cotizada' ? 'bg-emerald-100 text-emerald-800' :
  estado === 'en_proceso' ? 'bg-amber-100 text-amber-800' :
  estado === 'cancelada' ? 'bg-slate-100 text-slate-600' :
  'bg-blue-50 text-blue-700';

const estadoLabel = (estado: string) =>
  estado === 'en_proceso' ? 'En proceso' : estado[0].toUpperCase() + estado.slice(1);

export const SolicitudesSection = ({ solicitudes, onSendMessage, isPending, error, onModalClose }: SolicitudesSectionProps) => {
  const [messageOpen, setMessageOpen] = useState(false);
  const [message, setMessage] = useState<ClientMessagePayload>({ id_solicitud: '', contenido: '' });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Mis solicitudes</h2>
          <p className="text-sm text-slate-500">Seguimiento de solicitudes de servicio.</p>
        </div>
        {solicitudes.length > 0 && (
          <ModalForm
            title="Enviar mensaje"
            triggerLabel="Nuevo mensaje"
            open={messageOpen}
            onOpen={() => {
              setMessage({ id_solicitud: solicitudes[0].id_solicitud, contenido: '' });
              setMessageOpen(true);
            }}
            onClose={() => {
              setMessageOpen(false);
              onModalClose();
            }}
          >
            <form className="space-y-4" onSubmit={async (event) => {
              event.preventDefault();
              try {
                await onSendMessage(message);
                setMessageOpen(false);
              } catch {
                // El error se muestra vía error; el modal permanece abierto.
              }
            }}>
              <h2 className="text-xl font-semibold text-slate-900">Enviar mensaje</h2>
              <label className="block text-sm font-medium text-slate-700" htmlFor="message-request">Solicitud</label>
              <select id="message-request" className={fieldClass} value={message.id_solicitud} onChange={(event) => setMessage({ ...message, id_solicitud: event.target.value })} required>
                {solicitudes.map((request) => <option key={request.id_solicitud} value={request.id_solicitud}>{request.descripcion || `Solicitud ${request.id_solicitud.slice(0, 8)}`}</option>)}
              </select>
              <label className="block text-sm font-medium text-slate-700" htmlFor="client-message">Mensaje</label>
              <textarea id="client-message" className={fieldClass} value={message.contenido} onChange={(event) => setMessage({ ...message, contenido: event.target.value })} rows={4} maxLength={2000} required placeholder="Escribe tu mensaje" />
              {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error.message}</p>}
              <button type="submit" disabled={isPending} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                {isPending ? 'Enviando…' : 'Enviar mensaje'}
              </button>
            </form>
          </ModalForm>
        )}
      </div>
      <div className="space-y-3">
        {solicitudes.length === 0 && <p className="rounded-xl bg-white p-5 text-sm text-slate-500">Todavía no has enviado solicitudes.</p>}
        {solicitudes.map((request) => (
          <article key={request.id_solicitud} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex justify-between gap-3">
              <p className="font-medium">{request.descripcion || 'Solicitud de servicio'}</p>
              <span className={`h-fit rounded-full px-2.5 py-1 text-xs font-medium ${estadoBadgeClass(request.estado)}`}>
                {estadoLabel(request.estado)}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">{new Date(request.creado_en).toLocaleString()}</p>
          </article>
        ))}
      </div>
    </div>
  );
};
