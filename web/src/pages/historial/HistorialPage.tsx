import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { comercialApi } from '../../api/comercial.api';
import type { Cotizacion } from '../../types/comercial';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { CotizacionDetalleModal } from '../../components/comercial/CotizacionDetalleModal';
import { ConfirmAction } from '../../components/ui/ModalForm';

const formatPEN = (amount: number) =>
  amount.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });

const getSubtotal = (cotizacion: Cotizacion, index: number) =>
  cotizacion.versiones[index]?.detalles.reduce(
    (total, detalle) => total + Number(detalle.precio_unit ?? 0) * detalle.cantidad,
    0
  ) ?? 0;

const statusClassName: Record<string, string> = {
  borrador: 'bg-slate-100 text-slate-700',
  enviada: 'bg-blue-50 text-blue-700',
  aprobada: 'bg-emerald-50 text-emerald-700',
  rechazada: 'bg-red-50 text-red-700',
  cancelada: 'bg-slate-100 text-slate-600',
};

export const HistorialPage = () => {
  const queryClient = useQueryClient();
  const [cotizacionModal, setCotizacionModal] = useState<Cotizacion | null>(null);
  const {
    data: cotizaciones = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['comercial-cotizaciones'],
    queryFn: comercialApi.getCotizaciones,
  });

  const deleteMutation = useMutation({
    mutationFn: comercialApi.deleteCotizacion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comercial-cotizaciones'] }),
  });

  const versionesCount = cotizaciones.reduce((count, item) => count + item.versiones.length, 0);

  return (
    <div className="space-y-6 p-6 md:p-8">
      <ModulePageHeader
        title="Historial de cotizaciones"
        accentClassName="text-blue-600"
        description="Consulta las cotizaciones registradas y el detalle de cada una de sus versiones."
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-slate-800">Cotizaciones</h2>
          <span className="text-sm text-slate-500">
            {cotizaciones.length} cotizaciones · {versionesCount} versiones
          </span>
        </div>

        {isLoading && <p className="py-8 text-center text-slate-500">Cargando historial…</p>}
        {isError && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            No se pudo cargar el historial: {error instanceof Error ? error.message : 'Error desconocido.'}
          </p>
        )}
        {deleteMutation.error && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {deleteMutation.error.message}
          </p>
        )}
        {!isLoading && !isError && cotizaciones.length === 0 && (
          <p className="py-8 text-center text-slate-400">Aún no hay cotizaciones registradas.</p>
        )}

        {!isLoading && !isError && cotizaciones.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th scope="col" className="py-3 pr-4">Código</th>
                  <th scope="col" className="py-3 pr-4">Cliente</th>
                  <th scope="col" className="py-3 pr-4">Versión actual</th>
                  <th scope="col" className="py-3 pr-4">Subtotal antes de IGV</th>
                  <th scope="col" className="py-3 pr-4">Estado</th>
                  <th scope="col" className="py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cotizaciones.map((cotizacion) => {
                  const latestVersion = cotizacion.versiones[0];

                  return (
                    <tr key={cotizacion.id_cotizacion} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 pr-4 font-medium text-slate-800">{cotizacion.codigo}</td>
                      <td className="py-3 pr-4 text-slate-600">{cotizacion.cliente.razon_social}</td>
                      <td className="py-3 pr-4 text-slate-600">
                        {latestVersion ? `v${latestVersion.numero_version}` : '—'}
                      </td>
                      <td className="py-3 pr-4 text-slate-600">
                        {formatPEN(getSubtotal(cotizacion, 0))}
                      </td>
                      <td className="py-3 pr-4">
                        <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusClassName[cotizacion.estado] ?? 'bg-slate-100 text-slate-700'}`}>
                          {cotizacion.estado}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setCotizacionModal(cotizacion)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Ver
                          </button>
                          <ConfirmAction
                            label="Eliminar cotización"
                            description={`¿Eliminar la cotización ${cotizacion.codigo}? Esta acción no se puede deshacer.`}
                            onConfirm={() => deleteMutation.mutateAsync(cotizacion.id_cotizacion)}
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
      </section>

      <CotizacionDetalleModal cotizacion={cotizacionModal} onClose={() => setCotizacionModal(null)} />
    </div>
  );
};
