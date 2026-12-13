import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { comercialApi } from '../../api/comercial.api';
import type { Cotizacion, CotizacionManualInput, CotizacionManualLinea } from '../../types/comercial';
import { Modal } from '../ui/ModalForm';
import {
  ENSAYOS,
  MATRICES,
  calcularCargosAire,
  ensayosPorMatriz,
  type EnsayoCatalogo,
  type MatrizEnsayo,
} from '../../data/ensayosCatalogo';

const formatPEN = (amount: number) =>
  amount.toLocaleString('es-PE', { style: 'currency', currency: 'PEN' });

const IGV = 0.18;

type CotizacionManualModalProps = {
  open: boolean;
  onClose: () => void;
  onCreated?: (cotizacion: Cotizacion) => void;
};

const estadoLabel: Record<string, string> = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  cotizada: 'Cotizada',
  cancelada: 'Cancelada',
  error_borrador: 'Error de borrador',
};

export const CotizacionManualModal = ({ open, onClose, onCreated }: CotizacionManualModalProps) => {
  const queryClient = useQueryClient();
  const [idCliente, setIdCliente] = useState('');
  const [idSolicitud, setIdSolicitud] = useState('');
  const [matrizActiva, setMatrizActiva] = useState<MatrizEnsayo>('AGUA');
  const [seleccion, setSeleccion] = useState<Record<string, number>>({});
  const [notas, setNotas] = useState('');
  const [plazoDias, setPlazoDias] = useState('');

  const { data: clientes = [] } = useQuery({
    queryKey: ['comercial-clientes'],
    queryFn: comercialApi.getClientes,
    enabled: open,
  });
  const { data: solicitudes = [] } = useQuery({
    queryKey: ['comercial-solicitudes'],
    queryFn: comercialApi.getSolicitudes,
    enabled: open,
  });

  const clienteSeleccionado = clientes.find((cliente) => cliente.id_cliente === idCliente);
  const solicitudesCliente = useMemo(
    () =>
      solicitudes.filter(
        (solicitud) =>
          solicitud.id_cliente === idCliente && ['pendiente', 'en_proceso'].includes(solicitud.estado)
      ),
    [solicitudes, idCliente]
  );

  const lineasSeleccionadas = useMemo(
    () => ENSAYOS.filter((ensayo) => seleccion[ensayo.codigo] !== undefined),
    [seleccion]
  );

  const codigosAire = useMemo(
    () => new Set(lineasSeleccionadas.filter((ensayo) => ensayo.matriz === 'AIRE').map((ensayo) => ensayo.codigo)),
    [lineasSeleccionadas]
  );

  const cargosAutomaticos = useMemo(() => calcularCargosAire(codigosAire), [codigosAire]);

  const subtotalLineas = lineasSeleccionadas.reduce(
    (total, ensayo) => total + ensayo.precio_unit * (seleccion[ensayo.codigo] ?? 1),
    0
  );
  const subtotalCargos = cargosAutomaticos.reduce(
    (total, cargo) => total + cargo.precio_unit * cargo.cantidad,
    0
  );
  const subtotal = subtotalLineas + subtotalCargos;
  const igv = subtotal * IGV;
  const total = subtotal + igv;

  const conteoPorMatriz = useMemo(() => {
    const conteo: Record<MatrizEnsayo, number> = { AGUA: 0, AIRE: 0, SUELO: 0, RUIDO: 0 };
    lineasSeleccionadas.forEach((ensayo) => {
      conteo[ensayo.matriz] += 1;
    });
    return conteo;
  }, [lineasSeleccionadas]);

  const mutation = useMutation({
    mutationFn: (payload: CotizacionManualInput) => comercialApi.createCotizacionManual(payload),
    onSuccess: async (cotizacion) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['comercial-cotizaciones'] }),
        queryClient.invalidateQueries({ queryKey: ['comercial-solicitudes'] }),
        queryClient.invalidateQueries({ queryKey: ['comercial-servicios'] }),
      ]);
      onCreated?.(cotizacion);
      reset();
      onClose();
    },
  });

  const reset = () => {
    setIdCliente('');
    setIdSolicitud('');
    setMatrizActiva('AGUA');
    setSeleccion({});
    setNotas('');
    setPlazoDias('');
    mutation.reset();
  };

  const cerrar = () => {
    reset();
    onClose();
  };

  const alternarEnsayo = (ensayo: EnsayoCatalogo) => {
    setSeleccion((previo) => {
      if (previo[ensayo.codigo] !== undefined) {
        const copia = { ...previo };
        delete copia[ensayo.codigo];
        return copia;
      }
      return { ...previo, [ensayo.codigo]: 1 };
    });
  };

  const cambiarCantidad = (codigo: string, valor: string) => {
    const cantidad = Math.max(1, Math.min(10000, Math.floor(Number(valor) || 1)));
    setSeleccion((previo) => ({ ...previo, [codigo]: cantidad }));
  };

  const guardar = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!idCliente || lineasSeleccionadas.length === 0) return;

    const lineas: CotizacionManualLinea[] = lineasSeleccionadas.map((ensayo) => ({
      codigo: ensayo.codigo,
      matriz: ensayo.matriz,
      nombre: ensayo.nombre,
      metodo: ensayo.metodo,
      acreditacion: ensayo.acreditacion,
      cantidad: seleccion[ensayo.codigo] ?? 1,
      precio_unit: ensayo.precio_unit,
    }));

    mutation.mutate({
      id_cliente: idCliente,
      id_solicitud: idSolicitud || null,
      notas: notas.trim() || undefined,
      plazo_dias: plazoDias.trim() ? Number(plazoDias) : undefined,
      lineas,
      cargos: cargosAutomaticos.map((cargo) => ({
        nombre: cargo.nombre,
        descripcion: cargo.descripcion,
        cantidad: cargo.cantidad,
        precio_unit: cargo.precio_unit,
      })),
    });
  };

  const ensayosVisibles = ensayosPorMatriz(matrizActiva);
  const errorMessage =
    mutation.error instanceof Error ? mutation.error.message : mutation.error ? 'No se pudo crear la cotización.' : null;

  return (
    <Modal title="Nueva cotización" open={open} onClose={cerrar} className="max-w-5xl">
      <form onSubmit={guardar} className="space-y-5">
        {/* Cliente y datos */}
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">
              Cliente
              <select
                required
                value={idCliente}
                onChange={(event) => {
                  setIdCliente(event.target.value);
                  setIdSolicitud('');
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="">Seleccione un cliente...</option>
                {clientes
                  .filter((cliente) => cliente.activo)
                  .map((cliente) => (
                    <option key={cliente.id_cliente} value={cliente.id_cliente}>
                      {cliente.razon_social}
                    </option>
                  ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Solicitud asociada (opcional)
              <select
                value={idSolicitud}
                onChange={(event) => setIdSolicitud(event.target.value)}
                disabled={!idCliente || solicitudesCliente.length === 0}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm disabled:bg-slate-50 disabled:text-slate-400"
              >
                <option value="">
                  {idCliente && solicitudesCliente.length === 0
                    ? 'Sin solicitudes pendientes'
                    : 'Sin solicitud asociada'}
                </option>
                {solicitudesCliente.map((solicitud) => (
                  <option key={solicitud.id_solicitud} value={solicitud.id_solicitud}>
                    {estadoLabel[solicitud.estado] ?? solicitud.estado} ·{' '}
                    {(solicitud.descripcion ?? 'Solicitud sin descripción').slice(0, 60)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Datos del cliente</p>
            {clienteSeleccionado ? (
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                <div className="col-span-2">
                  <dt className="text-xs text-slate-500">Razón social</dt>
                  <dd className="font-medium text-slate-800">{clienteSeleccionado.razon_social}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">RUC</dt>
                  <dd className="text-slate-700">{clienteSeleccionado.ruc ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Correo</dt>
                  <dd className="break-all text-slate-700">{clienteSeleccionado.correo}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Teléfono</dt>
                  <dd className="text-slate-700">{clienteSeleccionado.telefono ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Dirección</dt>
                  <dd className="text-slate-700">{clienteSeleccionado.direccion ?? '—'}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-slate-400">Selecciona un cliente para ver sus datos.</p>
            )}
          </div>
        </section>

        {/* Matriz + catálogo */}
        <section className="rounded-xl border border-slate-200">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2">
            {MATRICES.map((matriz) => {
              const activa = matriz.id === matrizActiva;
              return (
                <button
                  key={matriz.id}
                  type="button"
                  onClick={() => setMatrizActiva(matriz.id)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    activa ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {matriz.nombre}
                  {conteoPorMatriz[matriz.id] > 0 && (
                    <span
                      className={`ml-2 rounded-full px-1.5 py-0.5 text-[11px] ${
                        activa ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {conteoPorMatriz[matriz.id]}
                    </span>
                  )}
                </button>
              );
            })}
            <span className="ml-auto text-xs text-slate-400">
              Precios unitarios del Excel de costos fijos (sin IGV)
            </span>
          </div>

          <div className="max-h-80 overflow-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="sticky top-0 bg-white text-xs uppercase tracking-wide text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="w-10 px-3 py-2" aria-label="Seleccionar" />
                  <th className="px-3 py-2">Ensayo</th>
                  <th className="px-3 py-2">Método / Acreditación</th>
                  <th className="px-3 py-2 text-right">Costo unit.</th>
                  <th className="w-24 px-3 py-2">Cant.</th>
                </tr>
              </thead>
              <tbody>
                {ensayosVisibles.map((ensayo, index) => {
                  const seleccionado = seleccion[ensayo.codigo] !== undefined;
                  const mostrarGrupo =
                    matrizActiva === 'AIRE' && (index === 0 || ensayosVisibles[index - 1].grupo !== ensayo.grupo);
                  return (
                    <FragmentRow
                      key={ensayo.codigo}
                      grupo={mostrarGrupo ? ensayo.grupo : undefined}
                    >
                      <tr className={seleccionado ? 'bg-blue-50/60' : 'hover:bg-slate-50'}>
                        <td className="px-3 py-2 align-top">
                          <input
                            type="checkbox"
                            checked={seleccionado}
                            onChange={() => alternarEnsayo(ensayo)}
                            aria-label={`Seleccionar ${ensayo.nombre}`}
                            className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <span className="font-medium text-slate-800">{ensayo.nombre}</span>
                          <span className="ml-2 text-[11px] text-slate-400">{ensayo.codigo}</span>
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-500">
                          {ensayo.metodo ?? '—'}
                          {ensayo.acreditacion ? ` · ${ensayo.acreditacion}` : ''}
                        </td>
                        <td className="px-3 py-2 text-right text-slate-700">{formatPEN(ensayo.precio_unit)}</td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min="1"
                            max="10000"
                            step="1"
                            value={seleccionado ? seleccion[ensayo.codigo] : ''}
                            placeholder="—"
                            disabled={!seleccionado}
                            onChange={(event) => cambiarCantidad(ensayo.codigo, event.target.value)}
                            className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 text-sm disabled:bg-slate-50 disabled:text-slate-300"
                          />
                        </td>
                      </tr>
                    </FragmentRow>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Cargos automáticos de aire */}
        {cargosAutomaticos.length > 0 && (
          <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
            <h3 className="text-sm font-semibold text-amber-900">Alquileres automáticos (aire)</h3>
            <p className="mt-1 text-xs text-amber-700">
              Se agregan según las reglas del Excel: gases, equipo de material particulado y estación
              meteorológica.
            </p>
            <ul className="mt-3 space-y-1.5">
              {cargosAutomaticos.map((cargo) => (
                <li key={cargo.clave} className="flex items-start justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">
                      {cargo.nombre}
                      {cargo.cantidad > 1 ? ` ×${cargo.cantidad}` : ''}
                    </p>
                    <p className="text-xs text-slate-500">{cargo.descripcion}</p>
                  </div>
                  <span className="whitespace-nowrap font-semibold text-slate-800">
                    {formatPEN(cargo.precio_unit * cargo.cantidad)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Totales + notas */}
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">
              Notas de la cotización (opcional)
              <textarea
                value={notas}
                onChange={(event) => setNotas(event.target.value)}
                maxLength={2000}
                rows={4}
                placeholder="Condiciones, alcance o observaciones para el cliente"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Plazo de entrega en días (opcional)
              <input
                type="number"
                min="1"
                max="365"
                step="1"
                value={plazoDias}
                onChange={(event) => setPlazoDias(event.target.value)}
                className="mt-1 w-32 rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              />
            </label>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Ensayos</dt>
                <dd className="text-slate-800">{formatPEN(subtotalLineas)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Alquileres</dt>
                <dd className="text-slate-800">{formatPEN(subtotalCargos)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <dt className="text-slate-600">Subtotal</dt>
                <dd className="text-slate-800">{formatPEN(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">IGV 18%</dt>
                <dd className="text-slate-800">{formatPEN(igv)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-300 pt-2 text-base">
                <dt className="font-semibold text-slate-900">Total</dt>
                <dd className="font-bold text-slate-900">{formatPEN(total)}</dd>
              </div>
            </dl>
          </div>
        </section>

        {errorMessage && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {errorMessage}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <span className="text-xs text-slate-500">
            {lineasSeleccionadas.length} ensayo(s) seleccionado(s)
          </span>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={cerrar}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!idCliente || lineasSeleccionadas.length === 0 || mutation.isPending}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending ? 'Creando...' : 'Crear cotización'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

const FragmentRow = ({ grupo, children }: { grupo?: 'GASES' | 'PARTICULADO'; children: React.ReactNode }) => (
  <>
    {grupo && (
      <tr>
        <td colSpan={5} className="bg-slate-100 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
          {grupo === 'GASES' ? 'Parámetros gaseosos' : 'Material particulado'}
        </td>
      </tr>
    )}
    {children}
  </>
);
