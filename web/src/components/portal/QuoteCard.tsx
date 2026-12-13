import { useState } from 'react';
import type { ClientPortalQuote } from '../../api/client-portal.api';
import { ModalForm } from '../ui/ModalForm';
import { fieldClass, formatCurrency } from './portal.utils';

export interface QuoteResponsePayload {
  id_envio: string;
  decision: 'aprobada' | 'rechazada';
  comentario: string;
}

interface QuoteCardProps {
  quote: ClientPortalQuote;
  onRespond: (payload: QuoteResponsePayload) => Promise<unknown>;
  isPending: boolean;
  error: Error | null;
  onModalClose: () => void;
}

export const QuoteCard = ({ quote, onRespond, isPending, error, onModalClose }: QuoteCardProps) => {
  const [replyOpen, setReplyOpen] = useState(false);
  const [reply, setReply] = useState<{ decision: 'aprobada' | 'rechazada'; comentario: string }>({
    decision: 'aprobada',
    comentario: '',
  });

  const total = quote.version.detalles.reduce(
    (sum, detail) => sum + Number(detail.precio_unit ?? 0) * detail.cantidad,
    0
  ) + quote.version.cargos_adicionales.reduce(
    (sum, cargo) => sum + Number(cargo.precio_unit) * cargo.cantidad,
    0
  );

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{quote.version.cotizacion.codigo}</h3>
          <p className="text-sm text-slate-500">Enviada {new Date(quote.enviado_en).toLocaleDateString()}</p>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">{quote.estado}</span>
      </div>
      <div className="mt-4">
        <h4 className="mb-2 text-sm font-semibold text-slate-800">Detalle de servicios</h4>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-3 py-2.5">Servicio o adicional</th>
                <th scope="col" className="px-3 py-2.5 text-right">Cantidad cotizada</th>
                <th scope="col" className="px-3 py-2.5 text-right">Precio unitario</th>
                <th scope="col" className="px-3 py-2.5 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {quote.version.detalles.map((detail, index) => (
                <tr key={`${quote.id_envio}-${index}`} className="border-t border-slate-100">
                  <td className="px-3 py-3">
                    <p className="font-medium text-slate-800">{detail.servicio.nombre}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {detail.servicio.codigo}
                      {detail.servicio.tipo_servicio?.nombre ? ` · ${detail.servicio.tipo_servicio.nombre}` : ''}
                    </p>
                    {detail.servicio.descripcion && (
                      <p className="mt-1 text-xs text-slate-600">{detail.servicio.descripcion}</p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right text-slate-700">{detail.cantidad}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right text-slate-700">
                    {detail.precio_unit == null ? 'Por confirmar' : formatCurrency(Number(detail.precio_unit))}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-slate-800">
                    {detail.precio_unit == null ? 'Por confirmar' : formatCurrency(Number(detail.precio_unit) * detail.cantidad)}
                  </td>
                </tr>
              ))}
              {quote.version.cargos_adicionales.map((cargo) => (
                <tr key={`${quote.id_envio}-${cargo.id_cargo_adicional}`} className="border-t border-slate-100">
                  <td className="px-3 py-3">
                    <p className="font-medium text-slate-800">{cargo.nombre}</p>
                    <p className="mt-0.5 text-xs font-medium text-amber-700">Servicio complementario</p>
                    {cargo.descripcion && (
                      <p className="mt-1 text-xs text-slate-600">{cargo.descripcion}</p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right text-slate-700">{cargo.cantidad}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right text-slate-700">
                    {formatCurrency(Number(cargo.precio_unit))}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-semibold text-slate-800">
                    {formatCurrency(Number(cargo.precio_unit) * cargo.cantidad)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-3 text-right font-semibold text-slate-900">
        Total: {formatCurrency(total)}
      </p>
      {quote.version.entregables.map((item, index) => (
        <p key={`${quote.id_envio}-delivery-${index}`} className="mt-2 text-sm text-slate-600">
          Entrega: {item.descripcion}{item.plazo_dias ? ` · ${item.plazo_dias} días` : ''}
        </p>
      ))}
      {quote.version.condiciones.length > 0 && (
        <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          <p className="font-medium">Condiciones</p>
          {quote.version.condiciones.map((condition, index) => <p key={`${quote.id_envio}-condition-${index}`} className="mt-1">{condition.descripcion}</p>)}
        </div>
      )}
      {quote.version.notas && <p className="mt-3 text-sm text-slate-600">{quote.version.notas}</p>}
      {quote.respuestas[0] ? (
        <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm">
          Tu respuesta: <strong>{quote.respuestas[0].decision}</strong>
          {quote.respuestas[0].comentario && <span className="block mt-1 text-slate-600">{quote.respuestas[0].comentario}</span>}
        </p>
      ) : quote.estado !== 'enviada' ? (
        <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
          Esta cotización ya no requiere respuesta.
        </p>
      ) : (
        <ModalForm
          title={`Responder ${quote.version.cotizacion.codigo}`}
          triggerLabel="Responder cotización"
          open={replyOpen}
          onOpen={() => {
            setReplyOpen(true);
            setReply({ decision: 'aprobada', comentario: '' });
          }}
          onClose={() => {
            setReplyOpen(false);
            onModalClose();
          }}
        >
          <form
            className="space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await onRespond({ id_envio: quote.id_envio, decision: reply.decision, comentario: reply.comentario });
                setReplyOpen(false);
              } catch {
                // El error se muestra vía error; el modal permanece abierto.
              }
            }}
          >
            <h2 className="text-xl font-semibold text-slate-900">Responder cotización {quote.version.cotizacion.codigo}</h2>
            <label className="block text-sm font-medium text-slate-700" htmlFor={`quote-decision-${quote.id_envio}`}>Decisión</label>
            <select
              id={`quote-decision-${quote.id_envio}`}
              className={fieldClass}
              value={reply.decision}
              onChange={(event) => setReply({ ...reply, decision: event.target.value as 'aprobada' | 'rechazada' })}
            >
              <option value="aprobada">Aprobar</option>
              <option value="rechazada">Rechazar</option>
            </select>
            <label className="block text-sm font-medium text-slate-700" htmlFor={`quote-comment-${quote.id_envio}`}>Comentario (opcional)</label>
            <textarea
              id={`quote-comment-${quote.id_envio}`}
              className={fieldClass}
              value={reply.comentario}
              onChange={(event) => setReply({ ...reply, comentario: event.target.value })}
              rows={4}
              maxLength={2000}
              placeholder="Agrega una nota para el laboratorio"
            />
            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error.message}</p>}
            <button type="submit" disabled={isPending} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
              {isPending ? 'Enviando…' : 'Enviar respuesta'}
            </button>
          </form>
        </ModalForm>
      )}
    </article>
  );
};
