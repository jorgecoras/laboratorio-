import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { comercialApi } from '../../../api/comercial.api';
import type { Cotizacion } from '../../../types/comercial';
import { CotizacionDetalleModal } from '../../../components/comercial/CotizacionDetalleModal';
import { CotizacionManualModal } from '../../../components/comercial/CotizacionManualModal';
import { RegistrarSolicitudModal } from '../../../components/comercial/RegistrarSolicitudModal';
import { ConfirmAction } from '../../../components/ui/ModalForm';

const formatPEN = (amount: number) =>
  amount.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });

const mutationError = (error: Error | null) => error?.message ?? null;

export const CotizacionesPanel = () => {
  const queryClient = useQueryClient();
  const [cotizacionModal, setCotizacionModal] = useState<Cotizacion | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [solicitudOpen, setSolicitudOpen] = useState(false);

  const { data: solicitudes = [], isLoading: loadingSolicitudes, error: solicitudesError } = useQuery({
    queryKey: ['comercial-solicitudes'],
    queryFn: comercialApi.getSolicitudes,
  });
  const { data: cotizaciones = [], isLoading: loadingCotizaciones, error: cotizacionesError } = useQuery({
    queryKey: ['comercial-cotizaciones'],
    queryFn: comercialApi.getCotizaciones,
  });

  const queryErrors = [solicitudesError, cotizacionesError].filter((e): e is Error => e instanceof Error);

  const sendMutation = useMutation({
    mutationFn: comercialApi.sendCotizacion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comercial-cotizaciones'] }),
  });

  const versionMutation = useMutation({
    mutationFn: comercialApi.createCotizacionVersion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comercial-cotizaciones'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: comercialApi.deleteCotizacion,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['comercial-cotizaciones'] }),
        queryClient.invalidateQueries({ queryKey: ['comercial-solicitudes'] }),
        queryClient.invalidateQueries({ queryKey: ['portal-solicitudes'] }),
      ]);
    },
  });

  return (
    <div className="space-y-6">
      {queryErrors.map((error) => (
        <p key={error.message} role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          No se pudo cargar información: {error.message}
        </p>
      ))}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-xl font-semibold text-slate-800">Solicitudes y cotizaciones</h2>
            <p className="mt-1 text-sm text-slate-500">
              Los envíos del portal generan un borrador automático con precio ML. También puedes registrar
              una solicitud o armar una cotización manual por ensayos.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSolicitudOpen(true)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Registrar solicitud
            </button>
            <button
              type="button"
              onClick={() => setManualOpen(true)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Nueva cotización
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cotizaciones</h3>
          <span className="text-xs text-slate-400">
            {solicitudes.length} solicitudes · {cotizaciones.length} cotizaciones
          </span>
        </div>

        {loadingSolicitudes || loadingCotizaciones ? (
          <p className="py-8 text-center text-slate-500">Cargando...</p>
        ) : cotizaciones.length === 0 ? (
          <p className="py-8 text-center text-slate-400">Aún no hay cotizaciones registradas.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 pr-4">Código</th>
                  <th className="py-3 pr-4">Cliente</th>
                  <th className="py-3 pr-4">Versión</th>
                  <th className="py-3 pr-4">Subtotal antes de IGV</th>
                  <th className="py-3 pr-4">Estado</th>
                  <th className="py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cotizaciones.map((cot: Cotizacion) => {
                  const version = cot.versiones[0];
                  const subtotal = version?.detalles.reduce(
                    (t, d) => t + Number(d.precio_unit ?? 0) * d.cantidad, 0
                  ) ?? 0;

                  return (
                    <tr key={cot.id_cotizacion} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 pr-4 font-medium text-slate-800">{cot.codigo}</td>
                      <td className="py-3 pr-4 text-slate-600">{cot.cliente.razon_social}</td>
                      <td className="py-3 pr-4 text-slate-600">{version ? `v${version.numero_version}` : '—'}</td>
                      <td className="py-3 pr-4 text-slate-600">{formatPEN(subtotal)}</td>
                      <td className="py-3 pr-4">
                        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{cot.estado}</span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setCotizacionModal(cot)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Ver
                          </button>
                          {cot.estado === 'borrador' && (
                            <button
                              type="button"
                              disabled={sendMutation.isPending}
                              onClick={() => sendMutation.mutate(cot.id_cotizacion)}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                            >
                              Marcar enviada
                            </button>
                          )}
                          {cot.estado !== 'borrador' && (
                            <button
                              type="button"
                              disabled={versionMutation.isPending}
                              onClick={() => versionMutation.mutate(cot.id_cotizacion)}
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-50"
                            >
                              Nueva versión
                            </button>
                          )}
                          <ConfirmAction
                            label="Eliminar cotización"
                            description={`¿Eliminar la cotización ${cot.codigo}? Esta acción no se puede deshacer.`}
                            onConfirm={() => deleteMutation.mutateAsync(cot.id_cotizacion)}
                            pending={deleteMutation.isPending}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {mutationError(sendMutation.error) && <p role="alert" className="mt-3 text-sm text-red-600">{mutationError(sendMutation.error)}</p>}
        {mutationError(versionMutation.error) && <p role="alert" className="mt-3 text-sm text-red-600">{mutationError(versionMutation.error)}</p>}
        {mutationError(deleteMutation.error) && <p role="alert" className="mt-3 text-sm text-red-600">{mutationError(deleteMutation.error)}</p>}
      </section>

      <RegistrarSolicitudModal open={solicitudOpen} onClose={() => setSolicitudOpen(false)} />
      <CotizacionManualModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        onCreated={(cotizacion) => setCotizacionModal(cotizacion)}
      />
      <CotizacionDetalleModal
        cotizacion={cotizacionModal}
        onClose={() => setCotizacionModal(null)}
        editable
      />
    </div>
  );
};
