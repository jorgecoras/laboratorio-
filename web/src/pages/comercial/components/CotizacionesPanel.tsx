import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { comercialApi } from '../../../api/comercial.api';
import type { Cotizacion, SolicitudCreateInput } from '../../../types/comercial';
import { CotizacionDetalleModal } from '../../../components/comercial/CotizacionDetalleModal';
import { ConfirmAction } from '../../../components/ui/ModalForm';

const formatPEN = (amount: number) =>
  amount.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });

const mutationError = (error: Error | null) => error?.message ?? null;

// ─── Panel principal ──────────────────────────────────────────────────────────
export const CotizacionesPanel = () => {
  const queryClient = useQueryClient();
  const [idCliente, setIdCliente] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [matriz, setMatriz] = useState('');
  const [tipoMuestra, setTipoMuestra] = useState('');
  const [ubicacion, setUbicacion] = useState('');
  const [idSolicitud, setIdSolicitud] = useState('');
  const [idServicio, setIdServicio] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [precioUnitario, setPrecioUnitario] = useState('');
  const [cotizacionModal, setCotizacionModal] = useState<Cotizacion | null>(null);

  const { data: clientes = [], error: clientesError } = useQuery({
    queryKey: ['comercial-clientes'],
    queryFn: comercialApi.getClientes,
  });
  const { data: servicios = [], error: serviciosError } = useQuery({
    queryKey: ['comercial-servicios'],
    queryFn: comercialApi.getServicios,
  });
  const { data: solicitudes = [], isLoading: loadingSolicitudes, error: solicitudesError } = useQuery({
    queryKey: ['comercial-solicitudes'],
    queryFn: comercialApi.getSolicitudes,
  });
  const { data: cotizaciones = [], isLoading: loadingCotizaciones, error: cotizacionesError } = useQuery({
    queryKey: ['comercial-cotizaciones'],
    queryFn: comercialApi.getCotizaciones,
  });

  const clienteOptions = useMemo(() => clientes.filter((c) => c.activo), [clientes]);
  const servicioOptions = useMemo(() => servicios.filter((s) => s.activo), [servicios]);
  const selectedRequest = solicitudes.find((s) => s.id_solicitud === idSolicitud);
  const queryErrors = [clientesError, serviciosError, solicitudesError, cotizacionesError]
    .filter((e): e is Error => e instanceof Error);

  const solicitudMutation = useMutation({
    mutationFn: (payload: SolicitudCreateInput) => comercialApi.createSolicitud(payload),
    onSuccess: async (solicitud) => {
      await queryClient.invalidateQueries({ queryKey: ['comercial-solicitudes'] });
      setIdSolicitud(solicitud.id_solicitud);
      setDescripcion(''); setMatriz(''); setTipoMuestra(''); setUbicacion('');
    },
  });

  const cotizacionMutation = useMutation({
    mutationFn: comercialApi.createCotizacion,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['comercial-cotizaciones'] }),
        queryClient.invalidateQueries({ queryKey: ['comercial-solicitudes'] }),
      ]);
      setPrecioUnitario(''); setCantidad(1);
    },
  });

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

  const createRequest = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    solicitudMutation.mutate({
      id_cliente: idCliente, descripcion,
      detalles_ambientales: [{ matriz_ambiental: matriz, tipo_muestra: tipoMuestra }],
      ubicaciones_muestreo: ubicacion ? [{ nombre: ubicacion }] : [],
    });
  };

  const createQuote = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedRequest || !idServicio) return;
    cotizacionMutation.mutate({
      id_cliente: selectedRequest.id_cliente,
      id_solicitud: selectedRequest.id_solicitud,
      detalles: [{ id_servicio: idServicio, cantidad, precio_unit: Number(precioUnitario) }],
    });
  };

  return (
    <div className="space-y-6">
      {queryErrors.map((error) => (
        <p key={error.message} role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          No se pudo cargar información: {error.message}
        </p>
      ))}

      <section className="grid gap-6 xl:grid-cols-2">
        {/* Registrar solicitud — solo para el admin cuando el cliente no usa el portal */}
        <form onSubmit={createRequest} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">Registrar solicitud</h2>
            <p className="mt-1 text-sm text-slate-500">Guarda el alcance ambiental antes de preparar la oferta.</p>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Cliente
            <select value={idCliente} onChange={(e) => setIdCliente(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5" required>
              <option value="">Seleccione un cliente...</option>
              {clienteOptions.map((c) => <option key={c.id_cliente} value={c.id_cliente}>{c.razon_social}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Descripción del requerimiento
            <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className="mt-1 min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2.5" placeholder="Alcance solicitado por el cliente" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Matriz ambiental
              <input value={matriz} onChange={(e) => setMatriz(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5" placeholder="Agua, aire, suelo..." />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Tipo de muestra
              <input value={tipoMuestra} onChange={(e) => setTipoMuestra(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5" />
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Ubicación de muestreo
            <input value={ubicacion} onChange={(e) => setUbicacion(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5" />
          </label>
          {mutationError(solicitudMutation.error) && <p role="alert" className="text-sm text-red-600">{mutationError(solicitudMutation.error)}</p>}
          <button disabled={solicitudMutation.isPending || clienteOptions.length === 0} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
            {solicitudMutation.isPending ? 'Guardando...' : 'Guardar solicitud'}
          </button>
        </form>

        {/* Info: cotización automática */}
        <div className="flex flex-col justify-center rounded-2xl border border-violet-200 bg-violet-50 p-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl">🤖</span>
            <h2 className="text-lg font-semibold text-violet-800">Cotización automática</h2>
          </div>
          <p className="text-sm text-violet-700 leading-relaxed">
            Cuando un cliente envía una solicitud desde el portal, el sistema <strong>genera automáticamente un borrador</strong> con el precio estimado por Machine Learning.
          </p>
          <p className="text-sm text-violet-600 mt-2 leading-relaxed">
            El admin revisa el borrador en <strong>Solicitudes</strong> y decide si enviar o cancelar.
          </p>
          <div className="mt-4 rounded-lg bg-white/60 border border-violet-200 px-4 py-3 text-xs text-violet-600">
            Para crear una cotización manual sin solicitud previa, usa el formulario de la izquierda.
          </div>
        </div>
      </section>

      {/* Tabla de cotizaciones con detalle ML */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800">Solicitudes y cotizaciones</h2>
          <span className="text-sm text-slate-500">{solicitudes.length} solicitudes · {cotizaciones.length} cotizaciones</span>
        </div>

        {loadingSolicitudes || loadingCotizaciones ? (
          <p className="py-8 text-center text-slate-500">Cargando...</p>
        ) : cotizaciones.length === 0 ? (
          <p className="py-8 text-center text-slate-400">Aún no hay cotizaciones registradas.</p>
        ) : (
          <div className="overflow-x-auto">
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

      <CotizacionDetalleModal cotizacion={cotizacionModal} onClose={() => setCotizacionModal(null)} />
    </div>
  );
};
