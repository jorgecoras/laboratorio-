import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { portalApi } from '../../api/portal.api';
import { comercialApi } from '../../api/comercial.api';
import type { ClientRequest } from '../../types/portal';
import type { CargoAdicionalCotizacion, Cotizacion, CotizacionDetalle } from '../../types/comercial';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { CotizacionDetalleModal } from '../../components/comercial/CotizacionDetalleModal';
import { ConfirmAction } from '../../components/ui/ModalForm';

const SolicitudRow = ({
  solicitud,
  cotizacion,
  onEnviar,
  onVer,
  onEliminar,
  onReintentar,
  enviando,
  eliminando,
  reintentando,
}: {
  solicitud: ClientRequest;
  cotizacion?: Cotizacion;
  onEnviar: (id: string) => void;
  onVer: (cotizacion: Cotizacion) => void;
  onEliminar: (id: string) => Promise<unknown>;
  onReintentar: (id: string) => void;
  enviando: boolean;
  eliminando: boolean;
  reintentando: boolean;
}) => {
  const borrador = solicitud.cotizaciones?.find((c) => c.estado === 'borrador');
  const enviada = solicitud.cotizaciones?.find((c) => c.estado === 'enviada' || c.estado === 'aprobada');
  const puedeReintentar = solicitud.puede_reintentar_borrador ?? false;

  return (
    <tr className="border-t border-slate-200 align-top hover:bg-slate-50 transition-colors">
      <td className="px-4 py-3">
        <p className="font-medium text-slate-800">{solicitud.cliente?.razon_social ?? 'Cliente'}</p>
        <p className="text-xs text-slate-500">{solicitud.cliente?.correo ?? solicitud.id_cliente}</p>
      </td>
      <td className="max-w-sm px-4 py-3 text-slate-700 text-sm">
        {solicitud.descripcion || 'Sin descripción'}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-slate-500 text-sm">
        {new Date(solicitud.creado_en).toLocaleString()}
      </td>
      <td className="px-4 py-3">
        {solicitud.estado === 'en_proceso' && (
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
            Borrador listo
          </span>
        )}
        {solicitud.estado === 'cotizada' && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
            Enviada al cliente
          </span>
        )}
        {solicitud.estado === 'pendiente' && !borrador && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
            {puedeReintentar ? 'Borrador pendiente' : 'Generando borrador...'}
          </span>
        )}
        {solicitud.estado === 'error_borrador' && !borrador && (
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
            Error al generar borrador
          </span>
        )}
        {solicitud.estado === 'cancelada' && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
            Cancelada
          </span>
        )}
      </td>
      <td className="px-4 py-3 text-right">
        {borrador && (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={!cotizacion}
              onClick={() => cotizacion && onVer(cotizacion)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Ver
            </button>
            <button
              type="button"
              onClick={() => onEnviar(solicitud.id_solicitud)}
              disabled={enviando}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              Enviar al cliente
            </button>
            {cotizacion && (
              <ConfirmAction
                label="Eliminar cotización"
                description={`¿Eliminar el borrador ${borrador.codigo}? La solicitud volverá a pendiente.`}
                onConfirm={() => onEliminar(cotizacion.id_cotizacion)}
                pending={eliminando}
              />
            )}
          </div>
        )}
        {enviada && cotizacion && (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => onVer(cotizacion)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Ver
            </button>
            <span className="self-center text-xs font-medium text-emerald-700">{enviada.codigo}</span>
          </div>
        )}
        {solicitud.estado === 'pendiente' && !borrador && (
          puedeReintentar ? (
            <button
              type="button"
              onClick={() => onReintentar(solicitud.id_solicitud)}
              disabled={reintentando}
              className="rounded-lg border border-amber-300 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-50"
            >
              Reintentar borrador
            </button>
          ) : (
            <span className="text-xs text-slate-400 animate-pulse">Espera...</span>
          )
        )}
        {solicitud.estado === 'error_borrador' && !borrador && (
          <button
            type="button"
            onClick={() => onReintentar(solicitud.id_solicitud)}
            disabled={reintentando}
            className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            Reintentar borrador
          </button>
        )}
      </td>
    </tr>
  );
};

export const SolicitudesPage = () => {
  const queryClient = useQueryClient();
  const [cotizacionModal, setCotizacionModal] = useState<Cotizacion | null>(null);

  const handleDetalleAgregado = (idVersion: string, detalle: CotizacionDetalle) => {
    setCotizacionModal((current) => {
      if (!current) return current;
      return {
        ...current,
        versiones: current.versiones.map((version) =>
          version.id_version === idVersion
            ? { ...version, detalles: [...version.detalles, detalle] }
            : version
        ),
      };
    });
  };

  const handleDetallePrecioActualizado = (idVersion: string, detalleActualizado: CotizacionDetalle) => {
    setCotizacionModal((current) => {
      if (!current) return current;
      return {
        ...current,
        versiones: current.versiones.map((version) =>
          version.id_version === idVersion
            ? {
                ...version,
                detalles: version.detalles.map((detalle) =>
                  detalle.id_detalle === detalleActualizado.id_detalle ? detalleActualizado : detalle
                ),
              }
            : version
        ),
      };
    });
  };

  const handleCargoAdicionalAgregado = (idVersion: string, cargo: CargoAdicionalCotizacion) => {
    setCotizacionModal((current) => {
      if (!current) return current;
      return {
        ...current,
        versiones: current.versiones.map((version) =>
          version.id_version === idVersion
            ? {
                ...version,
                cargos_adicionales: [...(version.cargos_adicionales ?? []), cargo],
              }
            : version
        ),
      };
    });
  };

  const { data: solicitudes = [], isLoading, error } = useQuery({
    queryKey: ['portal-solicitudes'],
    queryFn: portalApi.getSolicitudes,
    refetchInterval: 5000,
  });

  const { data: cotizaciones = [] } = useQuery({
    queryKey: ['comercial-cotizaciones'],
    queryFn: comercialApi.getCotizaciones,
  });

  const findCotizacion = (solicitud: ClientRequest) => {
    const linked = solicitud.cotizaciones?.[0];
    if (!linked) return undefined;
    return cotizaciones.find((item) => item.id_cotizacion === linked.id_cotizacion);
  };

  const invalidateSolicitudes = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['portal-solicitudes'] }),
      queryClient.invalidateQueries({ queryKey: ['comercial-cotizaciones'] }),
    ]);
  };

  const enviarMutation = useMutation({
    mutationFn: async (id_solicitud: string) => {
      const sol = solicitudes.find((s) => s.id_solicitud === id_solicitud);
      const borrador = sol?.cotizaciones?.find((c) => c.estado === 'borrador');
      if (!borrador) throw new Error('No hay borrador para enviar.');
      return comercialApi.sendCotizacion(borrador.id_cotizacion);
    },
    onSuccess: invalidateSolicitudes,
  });

  const deleteMutation = useMutation({
    mutationFn: comercialApi.deleteCotizacion,
    onSuccess: invalidateSolicitudes,
  });
  const reintentarMutation = useMutation({
    mutationFn: portalApi.reintentarBorrador,
    onSuccess: invalidateSolicitudes,
  });

  const pendientes = solicitudes.filter((s) =>
    s.estado === 'pendiente' || s.estado === 'en_proceso' || s.estado === 'error_borrador'
  );
  const procesadas = solicitudes.filter((s) => s.estado === 'cotizada' || s.estado === 'cancelada');

  return (
    <main className="space-y-6 p-8">
      <ModulePageHeader
        eyebrow="Atención al cliente"
        title="Solicitudes de clientes"
        accentClassName="text-blue-600"
        description="El sistema genera un borrador automático con precio ML cuando llega una solicitud. El admin revisa y decide si enviar o cancelar."
      />

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          No se pudieron cargar las solicitudes.
        </div>
      )}
      {enviarMutation.isSuccess && (
        <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
          Cotización enviada al cliente correctamente.
        </div>
      )}
      {enviarMutation.error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {enviarMutation.error.message}
        </div>
      )}
      {deleteMutation.error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {deleteMutation.error.message}
        </div>
      )}
      {reintentarMutation.error && (
        <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {reintentarMutation.error.message}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Solicitudes pendientes</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Cuando el cliente envía una solicitud, el sistema genera automáticamente un borrador con precio ML
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
            {pendientes.length}
          </span>
        </div>

        {isLoading ? (
          <p className="py-8 text-center text-sm text-slate-500">Cargando...</p>
        ) : pendientes.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
            No hay solicitudes pendientes.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Descripción</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                {pendientes.map((sol) => (
                  <SolicitudRow
                    key={sol.id_solicitud}
                    solicitud={sol}
                    cotizacion={findCotizacion(sol)}
                    onEnviar={(id) => enviarMutation.mutate(id)}
                    onVer={setCotizacionModal}
                    onEliminar={(id) => deleteMutation.mutateAsync(id)}
                    onReintentar={(id) => reintentarMutation.mutate(id)}
                    enviando={enviarMutation.isPending}
                    eliminando={deleteMutation.isPending}
                    reintentando={reintentarMutation.isPending}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {procesadas.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800">Historial</h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{procesadas.length}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Descripción</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Cotización</th>
                  <th className="px-4 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                {procesadas.map((sol) => {
                  const cot = findCotizacion(sol);
                  const aprobadaPorCliente = sol.cotizaciones?.some((item) => item.estado === 'aprobada') ?? false;
                  return (
                    <tr key={sol.id_solicitud} className="border-t border-slate-100">
                      <td className="px-4 py-3 font-medium text-slate-700">{sol.cliente?.razon_social}</td>
                      <td className="max-w-xs truncate px-4 py-3 text-slate-600">{sol.descripcion}</td>
                      <td className="px-4 py-3 text-slate-500">{new Date(sol.creado_en).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                          aprobadaPorCliente
                            ? 'bg-blue-100 text-blue-700'
                            : sol.estado === 'cotizada' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {aprobadaPorCliente
                            ? 'Aprobada por cliente'
                            : sol.estado === 'cotizada' ? 'Enviada' : 'Cancelada'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">{cot?.codigo ?? sol.cotizaciones?.[0]?.codigo ?? '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          {cot && (
                            <>
                              <button
                                type="button"
                                onClick={() => setCotizacionModal(cot)}
                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                Ver
                              </button>
                              <ConfirmAction
                                label="Eliminar cotización"
                                description={`¿Eliminar la cotización ${cot.codigo}? Esta acción no se puede deshacer.`}
                                onConfirm={() => deleteMutation.mutateAsync(cot.id_cotizacion)}
                                pending={deleteMutation.isPending}
                              />
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <CotizacionDetalleModal
        cotizacion={cotizacionModal}
        onClose={() => setCotizacionModal(null)}
        editable={cotizacionModal?.estado === 'borrador'}
        onDetalleAgregado={handleDetalleAgregado}
        onDetallePrecioActualizado={handleDetallePrecioActualizado}
        onCargoAdicionalAgregado={handleCargoAdicionalAgregado}
      />
    </main>
  );
};
