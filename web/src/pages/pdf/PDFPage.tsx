import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';
import { comercialApi } from '../../api/comercial.api';
import { CotizacionPDFDoc } from './CotizacionPDF';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import type { Cotizacion } from '../../types/comercial';

export const PDFPage = () => {
  const [idCotizacion, setIdCotizacion] = useState<string>('');
  const [mostrarPreview, setMostrarPreview] = useState(false);

  const { data: cotizaciones = [], isLoading } = useQuery({
    queryKey: ['comercial-cotizaciones'],
    queryFn: comercialApi.getCotizaciones,
  });

  const conDetalles = cotizaciones.filter(
    (c) => c.versiones?.length > 0 && c.versiones[0].detalles?.length > 0
  );

  // Auto-seleccionar la última cotización y abrir preview al cargar
  useEffect(() => {
    if (conDetalles.length > 0 && !idCotizacion) {
      setIdCotizacion(conDetalles[0].id_cotizacion);
      setMostrarPreview(true);
    }
  }, [conDetalles.length]);

  const cotSeleccionada: Cotizacion | undefined = conDetalles.find(
    (c) => c.id_cotizacion === idCotizacion
  );

  return (
    <div className="p-8 space-y-6">
      <ModulePageHeader
        eyebrow="MÓDULO"
        title="Diseño de Cotización PDF"
        accentClassName="text-blue-600"
        description="Genera y descarga el PDF formal de cotización para enviar al cliente."
      />

      {/* Selector */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-end">
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Selecciona una cotización
            </label>
            {isLoading ? (
              <div className="text-slate-400 text-sm">Cargando cotizaciones...</div>
            ) : (
              <select
                value={idCotizacion}
                onChange={(e) => { setIdCotizacion(e.target.value); setMostrarPreview(false); }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">-- Selecciona una cotización --</option>
                {conDetalles.map((c) => (
                  <option key={c.id_cotizacion} value={c.id_cotizacion}>
                    {c.codigo} · {c.cliente.razon_social} · {c.estado}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setMostrarPreview(true)}
              disabled={!cotSeleccionada}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
            >
              👁️ Ver preview
            </button>

            {cotSeleccionada && (
              <PDFDownloadLink
                document={<CotizacionPDFDoc cotizacion={cotSeleccionada} />}
                fileName={`${cotSeleccionada.codigo}.pdf`}
                className="flex-1"
              >
                {({ loading }) => (
                  <button
                    disabled={loading}
                    className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40 transition-colors"
                  >
                    {loading ? '⏳ Generando...' : '⬇️ Descargar'}
                  </button>
                )}
              </PDFDownloadLink>
            )}
          </div>
        </div>

        {/* Info de la cotización seleccionada */}
        {cotSeleccionada && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg bg-slate-50 border border-slate-100 px-3 py-2">
              <p className="text-xs text-slate-500">Código</p>
              <p className="text-sm font-semibold text-slate-700">{cotSeleccionada.codigo}</p>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-100 px-3 py-2">
              <p className="text-xs text-slate-500">Cliente</p>
              <p className="text-sm font-semibold text-slate-700 truncate">{cotSeleccionada.cliente.razon_social}</p>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-100 px-3 py-2">
              <p className="text-xs text-slate-500">Servicios</p>
              <p className="text-sm font-semibold text-slate-700">
                {(cotSeleccionada.versiones[0]?.detalles?.length ?? 0) +
                  (cotSeleccionada.versiones[0]?.cargos_adicionales?.length ?? 0)} ítem(s)
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-100 px-3 py-2">
              <p className="text-xs text-slate-500">Total (con IGV)</p>
              <p className="text-sm font-semibold text-emerald-700">
                {cotSeleccionada.versiones[0]?.detalles
                ? `S/ ${((cotSeleccionada.versiones[0].detalles.reduce(
                    (t, d) => t + Number(d.precio_unit ?? 0) * d.cantidad, 0
                  ) + (cotSeleccionada.versiones[0].cargos_adicionales ?? []).reduce(
                    (t, cargo) => t + Number(cargo.precio_unit) * cargo.cantidad, 0
                  )) * 1.18).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`
                  : '—'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Preview */}
      {mostrarPreview && cotSeleccionada && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-700">
              Vista previa — {cotSeleccionada.codigo}
            </h3>
            <button
              onClick={() => setMostrarPreview(false)}
              className="text-slate-400 hover:text-slate-600 text-sm"
            >
              ✕ Cerrar
            </button>
          </div>
          <div style={{ height: '800px' }}>
            <PDFViewer width="100%" height="100%" style={{ border: 'none' }}>
              <CotizacionPDFDoc cotizacion={cotSeleccionada} />
            </PDFViewer>
          </div>
        </div>
      )}

      {/* Sin cotizaciones */}
      {!isLoading && conDetalles.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-400 text-sm">
            No hay cotizaciones con servicios para generar PDF.
            Crea una cotización en <strong>Comercial</strong> primero.
          </p>
        </div>
      )}
    </div>
  );
};
