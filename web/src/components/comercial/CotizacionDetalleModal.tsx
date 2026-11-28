import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { comercialApi } from '../../api/comercial.api';
import { mlApi } from '../../api/ml.api';
import type { CargoAdicionalCotizacion, Cotizacion, CotizacionDetalle } from '../../types/comercial';
import { Modal } from '../ui/ModalForm';

const formatPEN = (amount: number) =>
  amount.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });

const getSubtotal = (cotizacion: Cotizacion, index: number) =>
  cotizacion.versiones[index]
    ? cotizacion.versiones[index].detalles.reduce(
        (total, detalle) => total + Number(detalle.precio_unit ?? 0) * detalle.cantidad,
        0
      ) +
      (cotizacion.versiones[index].cargos_adicionales ?? []).reduce(
        (total, cargo) => total + Number(cargo.precio_unit) * cargo.cantidad,
        0
      )
    : 0;

const MLBadge = ({ id_version, subtotal }: { id_version: string; subtotal: number }) => {
  const { data: predicciones = [] } = useQuery({
    queryKey: ['ml-prediccion-version', id_version],
    queryFn: () => mlApi.getPrediccionesPorVersion(id_version),
    staleTime: 1000 * 60 * 5,
  });

  const prediccion = predicciones[0];
  if (!prediccion) return null;

  const estimado = Number(prediccion.valor_predicho);
  const diff = subtotal > 0 ? ((subtotal - estimado) / estimado) * 100 : 0;

  return (
    <div className="flex items-start gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2">
      <span className="mt-0.5 text-sm">🤖</span>
      <div>
        <p className="text-xs font-semibold text-violet-700">Estimado ML: {formatPEN(estimado)}</p>
        <p className="text-[11px] text-violet-500">
          {Math.abs(diff) < 15
            ? 'Precio dentro del rango histórico ✓'
            : diff > 0
              ? `Tu precio está ${diff.toFixed(0)}% sobre el estimado`
              : `Tu precio está ${Math.abs(diff).toFixed(0)}% bajo el estimado`}
        </p>
      </div>
    </div>
  );
};

type CotizacionDetalleModalProps = {
  cotizacion: Cotizacion | null;
  onClose: () => void;
  editable?: boolean;
  onDetalleAgregado?: (idVersion: string, detalle: CotizacionDetalle) => void;
  onDetallePrecioActualizado?: (idVersion: string, detalle: CotizacionDetalle) => void;
  onCargoAdicionalAgregado?: (idVersion: string, cargo: CargoAdicionalCotizacion) => void;
};

export const CotizacionDetalleModal = ({
  cotizacion,
  onClose,
  editable = false,
  onDetalleAgregado,
  onDetallePrecioActualizado,
  onCargoAdicionalAgregado,
}: CotizacionDetalleModalProps) => {
  const queryClient = useQueryClient();
  const [idServicio, setIdServicio] = useState('');
  const [cantidad, setCantidad] = useState('1');
  const [precioUnitario, setPrecioUnitario] = useState('');
  const [detalleEnEdicion, setDetalleEnEdicion] = useState('');
  const [precioDetalleEditado, setPrecioDetalleEditado] = useState('');
  const [nombreCargo, setNombreCargo] = useState('');
  const [descripcionCargo, setDescripcionCargo] = useState('');
  const [cantidadCargo, setCantidadCargo] = useState('1');
  const [precioCargo, setPrecioCargo] = useState('');
  const versionEditable = cotizacion?.estado === 'borrador' ? cotizacion.versiones[0] : undefined;
  const puedeAgregar = editable && Boolean(versionEditable);

  const {
    data: servicios = [],
    isLoading: cargandoServicios,
    error: errorServicios,
  } = useQuery({
    queryKey: ['comercial-servicios'],
    queryFn: comercialApi.getServicios,
    enabled: puedeAgregar,
  });

  const servicioSeleccionado = servicios.find((servicio) => servicio.id_servicio === idServicio);

  const agregarDetalleMutation = useMutation({
    mutationFn: () => {
      if (!versionEditable) throw new Error('No hay una versión borrador para editar.');
      return comercialApi.addCotizacionDetalle(versionEditable.id_version, {
        id_servicio: idServicio,
        cantidad: Number(cantidad),
        precio_unit: Number(precioUnitario),
      });
    },
    onSuccess: async (detalle) => {
      if (versionEditable) onDetalleAgregado?.(versionEditable.id_version, detalle);
      setIdServicio('');
      setCantidad('1');
      setPrecioUnitario('');
      await queryClient.invalidateQueries({ queryKey: ['comercial-cotizaciones'] });
    },
  });

  const agregarCargoMutation = useMutation({
    mutationFn: () => {
      if (!versionEditable) throw new Error('No hay una versión borrador para editar.');
      return comercialApi.addCotizacionCargoAdicional(versionEditable.id_version, {
        nombre: nombreCargo,
        descripcion: descripcionCargo,
        cantidad: Number(cantidadCargo),
        precio_unit: Number(precioCargo),
      });
    },
    onSuccess: async (cargo) => {
      if (versionEditable) onCargoAdicionalAgregado?.(versionEditable.id_version, cargo);
      setNombreCargo('');
      setDescripcionCargo('');
      setCantidadCargo('1');
      setPrecioCargo('');
      await queryClient.invalidateQueries({ queryKey: ['comercial-cotizaciones'] });
    },
  });

  const actualizarPrecioMutation = useMutation({
    mutationFn: ({ idDetalle, precio }: { idDetalle: string; precio: number }) =>
      comercialApi.updateCotizacionDetallePrecio(idDetalle, precio),
    onSuccess: async (detalle) => {
      if (versionEditable) onDetallePrecioActualizado?.(versionEditable.id_version, detalle);
      setDetalleEnEdicion('');
      setPrecioDetalleEditado('');
      await queryClient.invalidateQueries({ queryKey: ['comercial-cotizaciones'] });
    },
  });

  const handleServicioChange = (nextId: string) => {
    setIdServicio(nextId);
    const servicio = servicios.find((item) => item.id_servicio === nextId);
    setPrecioUnitario(
      servicio?.precio_historico_unit == null ? '' : String(servicio.precio_historico_unit)
    );
  };

  const title = cotizacion ? `Cotización ${cotizacion.codigo}` : 'Detalle de cotización';

  return (
    <Modal title={title} open={Boolean(cotizacion)} onClose={onClose} className="max-w-3xl">
      {cotizacion && (
        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cliente</p>
              <p className="mt-1 text-sm font-medium text-slate-800">{cotizacion.cliente.razon_social}</p>
              <p className="text-xs text-slate-500">{cotizacion.cliente.correo}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Estado</p>
              <p className="mt-1 text-sm font-medium capitalize text-slate-800">{cotizacion.estado}</p>
              {cotizacion.solicitud?.descripcion && (
                <p className="mt-2 text-xs text-slate-500">{cotizacion.solicitud.descripcion}</p>
              )}
            </div>
          </div>

          {cotizacion.versiones.length === 0 ? (
            <p className="text-sm text-slate-500">Esta cotización todavía no tiene versiones.</p>
          ) : (
            cotizacion.versiones.map((version, versionIndex) => {
              const subtotal = getSubtotal(cotizacion, versionIndex);
              const subtotalServicios = version.detalles.reduce(
                (total, detalle) => total + Number(detalle.precio_unit ?? 0) * detalle.cantidad,
                0
              );
              return (
                <section key={version.id_version} className="space-y-3 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Versión {version.numero_version}
                    </h3>
                    <span className="text-xs text-slate-400">
                      {version.detalles.length} servicio(s)
                      {(version.cargos_adicionales?.length ?? 0) > 0
                        ? ` · ${version.cargos_adicionales?.length} adicional(es)`
                        : ''}
                      {' · '}
                      {version.detalles.reduce((total, detalle) => total + detalle.cantidad, 0) +
                        (version.cargos_adicionales ?? []).reduce((total, cargo) => total + cargo.cantidad, 0)} unidad(es)
                    </span>
                  </div>

                  {version.detalles.length === 0 ? (
                    <p className="text-sm text-slate-500">No hay servicios en esta versión.</p>
                  ) : (
                    <div className="space-y-2">
                      {version.detalles.map((detalle) => (
                        <div
                          key={detalle.id_detalle}
                          className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                        >
                          <div>
                            <p className="text-sm font-medium text-slate-700">{detalle.servicio.nombre}</p>
                            <p className="text-xs text-slate-500">
                              {detalle.servicio.codigo}
                              {detalle.servicio.tipo_servicio?.nombre ? ` · ${detalle.servicio.tipo_servicio.nombre}` : ''}
                            </p>
                            {detalle.servicio.descripcion && (
                              <p className="mt-1 max-w-xl text-xs text-slate-500">
                                {detalle.servicio.descripcion}
                              </p>
                            )}
                            <p className="mt-1 text-xs text-slate-600">
                              Cantidad: <span className="font-medium">{detalle.cantidad}</span>
                            </p>
                          </div>
                          <div className="text-right">
                            {detalleEnEdicion === detalle.id_detalle ? (
                              <div className="space-y-2">
                                <label className="block text-left text-xs font-medium text-slate-600">
                                  Precio unitario (PEN)
                                  <input
                                    autoFocus
                                    type="number"
                                    min="0"
                                    max="9999999999.99"
                                    step="0.01"
                                    value={precioDetalleEditado}
                                    onChange={(event) => setPrecioDetalleEditado(event.target.value)}
                                    disabled={actualizarPrecioMutation.isPending}
                                    className="mt-1 w-36 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
                                  />
                                </label>
                                {actualizarPrecioMutation.error && (
                                  <p role="alert" className="max-w-48 text-left text-xs text-red-700">
                                    {actualizarPrecioMutation.error instanceof Error
                                      ? actualizarPrecioMutation.error.message
                                      : 'No se pudo actualizar el precio.'}
                                  </p>
                                )}
                                <div className="flex justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDetalleEnEdicion('');
                                      setPrecioDetalleEditado('');
                                      actualizarPrecioMutation.reset();
                                    }}
                                    disabled={actualizarPrecioMutation.isPending}
                                    className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                                  >
                                    Cancelar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      actualizarPrecioMutation.mutate({
                                        idDetalle: detalle.id_detalle,
                                        precio: Number(precioDetalleEditado),
                                      })
                                    }
                                    disabled={
                                      !precioDetalleEditado ||
                                      !Number.isFinite(Number(precioDetalleEditado)) ||
                                      Number(precioDetalleEditado) < 0 ||
                                      actualizarPrecioMutation.isPending
                                    }
                                    className="rounded-md bg-blue-600 px-2 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                  >
                                    {actualizarPrecioMutation.isPending ? 'Guardando...' : 'Guardar'}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <p className="text-sm font-semibold text-slate-800">
                                  {detalle.precio_unit == null
                                    ? 'Por confirmar'
                                    : formatPEN(Number(detalle.precio_unit) * detalle.cantidad)}
                                </p>
                                <p className="text-xs text-slate-400">
                                  {detalle.precio_unit == null ? '—' : `${formatPEN(Number(detalle.precio_unit))} c/u`}
                                </p>
                                {puedeAgregar && versionIndex === 0 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDetalleEnEdicion(detalle.id_detalle);
                                      setPrecioDetalleEditado(detalle.precio_unit == null ? '' : String(detalle.precio_unit));
                                      actualizarPrecioMutation.reset();
                                    }}
                                    className="mt-1 text-xs font-medium text-blue-700 hover:text-blue-900"
                                  >
                                    Modificar precio
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {(version.cargos_adicionales?.length ?? 0) > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Servicios complementarios y gastos
                      </h4>
                      {version.cargos_adicionales?.map((cargo) => (
                        <div
                          key={cargo.id_cargo_adicional}
                          className="flex items-center justify-between gap-3 rounded-lg border border-amber-100 bg-amber-50/60 px-3 py-2"
                        >
                          <div>
                            <p className="text-sm font-medium text-slate-700">{cargo.nombre}</p>
                            {cargo.descripcion && (
                              <p className="mt-1 text-xs text-slate-500">{cargo.descripcion}</p>
                            )}
                            <p className="mt-1 text-xs text-slate-600">
                              Cantidad: <span className="font-medium">{cargo.cantidad}</span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-slate-800">
                              {formatPEN(Number(cargo.precio_unit) * cargo.cantidad)}
                            </p>
                            <p className="text-xs text-slate-400">
                              {formatPEN(Number(cargo.precio_unit))} c/u
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-between border-t border-slate-200 pt-2">
                    <span className="text-sm font-semibold text-slate-700">Subtotal antes de IGV</span>
                    <span className="text-sm font-bold text-slate-900">{formatPEN(subtotal)}</span>
                  </div>

                  <MLBadge id_version={version.id_version} subtotal={subtotalServicios} />

                  {puedeAgregar && versionIndex === 0 && (
                    <form
                      className="space-y-3 rounded-lg border border-blue-100 bg-blue-50/60 p-3"
                      onSubmit={(event) => {
                        event.preventDefault();
                        agregarDetalleMutation.mutate();
                      }}
                    >
                      <h4 className="text-sm font-semibold text-slate-800">Agregar servicio</h4>
                      <div>
                        <label htmlFor="cotizacion-servicio" className="mb-1 block text-xs font-medium text-slate-600">
                          Servicio
                        </label>
                        <select
                          id="cotizacion-servicio"
                          required
                          value={idServicio}
                          onChange={(event) => handleServicioChange(event.target.value)}
                          disabled={cargandoServicios || agregarDetalleMutation.isPending}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                        >
                          <option value="">Selecciona un servicio</option>
                          {servicios.filter((servicio) => servicio.activo).map((servicio) => (
                            <option key={servicio.id_servicio} value={servicio.id_servicio}>
                              {servicio.codigo} · {servicio.nombre}
                            </option>
                          ))}
                        </select>
                      </div>
                      {servicioSeleccionado?.descripcion && (
                        <p className="rounded-md bg-white px-3 py-2 text-xs text-slate-600">
                          <span className="font-semibold">Descripción:</span> {servicioSeleccionado.descripcion}
                        </p>
                      )}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cotizacion-cantidad" className="mb-1 block text-xs font-medium text-slate-600">
                            Cantidad
                          </label>
                          <input
                            id="cotizacion-cantidad"
                            type="number"
                            min="1"
                            step="1"
                            required
                            value={cantidad}
                            onChange={(event) => setCantidad(event.target.value)}
                            disabled={agregarDetalleMutation.isPending}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="cotizacion-precio-unitario" className="mb-1 block text-xs font-medium text-slate-600">
                            Precio unitario (PEN)
                          </label>
                          <input
                            id="cotizacion-precio-unitario"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={precioUnitario}
                            onChange={(event) => setPrecioUnitario(event.target.value)}
                            disabled={agregarDetalleMutation.isPending}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      {errorServicios && (
                        <p role="alert" className="text-xs text-red-700">
                          No se pudo cargar el catálogo de servicios.
                        </p>
                      )}
                      {agregarDetalleMutation.error && (
                        <p role="alert" className="text-xs text-red-700">
                          {agregarDetalleMutation.error instanceof Error
                            ? agregarDetalleMutation.error.message
                            : 'No se pudo agregar el servicio.'}
                        </p>
                      )}
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={!idServicio || !precioUnitario || agregarDetalleMutation.isPending}
                          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {agregarDetalleMutation.isPending ? 'Agregando...' : 'Agregar a la cotización'}
                        </button>
                      </div>
                    </form>
                  )}

                  {puedeAgregar && versionIndex === 0 && (
                    <form
                      className="space-y-3 rounded-lg border border-amber-200 bg-amber-50/50 p-3"
                      onSubmit={(event) => {
                        event.preventDefault();
                        agregarCargoMutation.mutate();
                      }}
                    >
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800">Agregar costo complementario</h4>
                        <p className="mt-1 text-xs text-slate-500">
                          Por ejemplo: alquiler de camioneta, personal de campo o viáticos. Aparecerá como línea separada para el cliente.
                        </p>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cotizacion-cargo-nombre" className="mb-1 block text-xs font-medium text-slate-600">
                            Nombre
                          </label>
                          <input
                            id="cotizacion-cargo-nombre"
                            value={nombreCargo}
                            onChange={(event) => setNombreCargo(event.target.value)}
                            maxLength={200}
                            required
                            disabled={agregarCargoMutation.isPending}
                            placeholder="Alquiler de camioneta"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="cotizacion-cargo-descripcion" className="mb-1 block text-xs font-medium text-slate-600">
                            Descripción (opcional)
                          </label>
                          <input
                            id="cotizacion-cargo-descripcion"
                            value={descripcionCargo}
                            onChange={(event) => setDescripcionCargo(event.target.value)}
                            maxLength={1000}
                            disabled={agregarCargoMutation.isPending}
                            placeholder="Traslado del equipo al punto de muestreo"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="cotizacion-cargo-cantidad" className="mb-1 block text-xs font-medium text-slate-600">
                            Cantidad
                          </label>
                          <input
                            id="cotizacion-cargo-cantidad"
                            type="number"
                            min="1"
                            step="1"
                            value={cantidadCargo}
                            onChange={(event) => setCantidadCargo(event.target.value)}
                            required
                            disabled={agregarCargoMutation.isPending}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="cotizacion-cargo-precio" className="mb-1 block text-xs font-medium text-slate-600">
                            Precio unitario (PEN)
                          </label>
                          <input
                            id="cotizacion-cargo-precio"
                            type="number"
                            min="0"
                            step="0.01"
                            value={precioCargo}
                            onChange={(event) => setPrecioCargo(event.target.value)}
                            required
                            disabled={agregarCargoMutation.isPending}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      {agregarCargoMutation.error && (
                        <p role="alert" className="text-xs text-red-700">
                          {agregarCargoMutation.error instanceof Error
                            ? agregarCargoMutation.error.message
                            : 'No se pudo agregar el costo complementario.'}
                        </p>
                      )}
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={
                            !nombreCargo.trim() || !precioCargo || agregarCargoMutation.isPending
                          }
                          className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {agregarCargoMutation.isPending ? 'Agregando...' : 'Agregar costo'}
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              );
            })
          )}
        </div>
      )}
    </Modal>
  );
};
