import { useState, useRef, useEffect, type FormEvent } from 'react';
import { iaApi } from '../../api/ia.api';
import type { ClientCatalogCategory } from '../../api/client-portal.api';
import { fieldClass } from './portal.utils';

export interface SolicitudPayload {
  descripcion: string;
  servicios: Array<{ id_servicio: string; cantidad: number }>;
}

export interface FormularioSolicitudProps {
  onSubmit: (payload: SolicitudPayload) => void;
  isPending: boolean;
  error: Error | null;
  catalog: ClientCatalogCategory[];
  catalogLoading: boolean;
  catalogError: Error | null;
}

// ─── Formulario de solicitud con IA ──────────────────────────────────────────
export const FormularioSolicitud = ({
  onSubmit,
  isPending,
  error,
  catalog,
  catalogLoading,
  catalogError,
}: FormularioSolicitudProps) => {
  const [descripcion, setDescripcion]       = useState('');
  const [sugerencias, setSugerencias]       = useState<string[]>([]);
  const [cargandoSug, setCargandoSug]       = useState(false);
  const [cargandoMej, setCargandoMej]       = useState(false);
  const [tipoServicio, setTipoServicio]     = useState('');
  const [busqueda, setBusqueda]             = useState('');
  const [serviciosSeleccionados, setServiciosSeleccionados] = useState<Record<string, number>>({});
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const servicios = catalog.flatMap((tipo) =>
    tipo.servicios.map((servicio) => ({ ...servicio, tipoServicio: tipo.nombre, idTipoServicio: tipo.id_tipo_servicio }))
  );
  const serviciosVisibles = servicios.filter((servicio) => {
    const coincideTipo = !tipoServicio || servicio.idTipoServicio === tipoServicio;
    const termino = busqueda.trim().toLocaleLowerCase();
    const coincideBusqueda = !termino || `${servicio.codigo} ${servicio.nombre} ${servicio.descripcion ?? ''} ${servicio.tipoServicio}`.toLocaleLowerCase().includes(termino);
    return coincideTipo && coincideBusqueda;
  });
  const cantidadSeleccionada = Object.keys(serviciosSeleccionados).length;

  // Sugerencias automáticas mientras escribe (debounce 800ms)
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (descripcion.length < 8) { setSugerencias([]); return; }
    timerRef.current = setTimeout(async () => {
      setCargandoSug(true);
      try {
        const sug = await iaApi.sugerir(descripcion);
        setSugerencias(sug);
      } catch { setSugerencias([]); }
      finally { setCargandoSug(false); }
    }, 800);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [descripcion]);

  const mejorar = async () => {
    if (!descripcion.trim()) return;
    setCargandoMej(true);
    try {
      const mejorado = await iaApi.mejorar(descripcion);
      setDescripcion(mejorado);
      setSugerencias([]);
    } catch { /* silencioso */ }
    finally { setCargandoMej(false); }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorValidacion(null);
    const selected = Object.entries(serviciosSeleccionados).map(([id_servicio, cantidad]) => ({ id_servicio, cantidad }));
    if (selected.length === 0 && descripcion.trim().length < 10) {
      setErrorValidacion('Selecciona al menos un servicio o describe lo que necesitas (mínimo 10 caracteres).');
      return;
    }
    onSubmit({ descripcion: descripcion.trim(), servicios: selected });
  };

  return (
    <form className="space-y-5" onSubmit={submit}>
      <h2 className="text-xl font-semibold text-slate-900">Solicitar una cotización</h2>

      <div>
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-slate-800">Explora el catálogo de servicios</h3>
          <p className="mt-1 text-xs text-slate-500">Filtra por tipo, busca por nombre o código y elige los servicios que necesitas.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <label className="text-sm font-medium text-slate-700">
            Tipo de servicio
            <select
              className={`${fieldClass} mt-1`}
              value={tipoServicio}
              onChange={(event) => setTipoServicio(event.target.value)}
            >
              <option value="">Todos los tipos</option>
              {catalog.map((tipo) => <option key={tipo.id_tipo_servicio} value={tipo.id_tipo_servicio}>{tipo.nombre}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Buscar en el catálogo
            <input
              className={`${fieldClass} mt-1`}
              type="search"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Nombre, código o descripción"
            />
          </label>
        </div>

        {catalogLoading && <p className="mt-3 text-sm text-slate-500">Cargando catálogo de servicios…</p>}
        {catalogError && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">No se pudo cargar el catálogo: {catalogError.message}</p>}
        {!catalogLoading && !catalogError && serviciosVisibles.length === 0 && (
          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-4 text-sm text-slate-500">
            {servicios.length === 0 ? 'Todavía no hay servicios disponibles en el catálogo.' : 'No encontramos servicios para esa búsqueda.'}
          </p>
        )}

        {serviciosVisibles.length > 0 && (
          <div className="mt-3 grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {serviciosVisibles.map((servicio) => {
              const isSelected = serviciosSeleccionados[servicio.id_servicio] !== undefined;
              return (
                <div
                  key={servicio.id_servicio}
                  className={`cursor-pointer rounded-xl border p-3 transition ${
                    isSelected ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-200' : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <label className="flex cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(event) => {
                        setErrorValidacion(null);
                        setServiciosSeleccionados((current) => {
                          const next = { ...current };
                          if (event.target.checked) next[servicio.id_servicio] = 1;
                          else delete next[servicio.id_servicio];
                          return next;
                        });
                      }}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-medium text-blue-700">{servicio.tipoServicio} · {servicio.codigo}</span>
                      <span className="mt-0.5 block text-sm font-semibold text-slate-800">{servicio.nombre}</span>
                      {servicio.descripcion && <span className="mt-1 block text-xs text-slate-500">{servicio.descripcion}</span>}
                    </span>
                  </label>
                  {isSelected && (
                    <label className="mt-3 flex items-center justify-between border-t border-blue-100 pt-2 text-xs font-medium text-slate-600">
                      Cantidad solicitada
                      <input
                        type="number"
                        min="1"
                        max="10000"
                        value={serviciosSeleccionados[servicio.id_servicio]}
                        onChange={(event) => {
                          const value = Number(event.target.value);
                          if (Number.isInteger(value) && value >= 1 && value <= 10000) {
                            setServiciosSeleccionados((current) => ({ ...current, [servicio.id_servicio]: value }));
                          }
                        }}
                        onClick={(event) => event.stopPropagation()}
                        className="w-20 rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800"
                      />
                    </label>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {cantidadSeleccionada > 0 && (
          <div className="mt-2 space-y-0.5">
            <p className="text-sm font-medium text-blue-700">
              {cantidadSeleccionada} servicio{cantidadSeleccionada === 1 ? '' : 's'} distinto{cantidadSeleccionada === 1 ? '' : 's'} seleccionado{cantidadSeleccionada === 1 ? '' : 's'}
            </p>
            <p className="text-xs text-slate-500">
              La cantidad de cada tarjeta indica cuántas unidades o muestras cotizar de ese servicio.
            </p>
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium text-slate-700">Cuéntanos más detalles (opcional si seleccionaste servicios)</label>
          <button
            type="button"
            onClick={mejorar}
            disabled={cargandoMej || descripcion.length < 10}
            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 disabled:opacity-40"
          >
            {cargandoMej ? '✨ Mejorando...' : '✨ Mejorar con IA'}
          </button>
        </div>

        <textarea
          className={fieldClass}
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Describe el tipo de muestra, ubicación, parámetros u otro detalle que debamos conocer."
          rows={4}
          maxLength={2000}
        />
      </div>

      {/* Sugerencias IA */}
      {(cargandoSug || sugerencias.length > 0) && (
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 space-y-2">
          <p className="text-xs font-semibold text-blue-700 flex items-center gap-1">
            🤖 Sugerencias IA
            {cargandoSug && <span className="text-blue-400 animate-pulse ml-1">generando...</span>}
          </p>
          {sugerencias.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setDescripcion(s); setSugerencias([]); }}
              className="w-full text-left rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs text-slate-700 hover:border-blue-400 hover:bg-blue-50 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {errorValidacion && <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{errorValidacion}</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error.message}</p>}

      <button
        type="submit"
        disabled={isPending || (cantidadSeleccionada === 0 && descripcion.trim().length < 10)}
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {isPending ? 'Enviando…' : 'Enviar solicitud'}
      </button>
    </form>
  );
};
