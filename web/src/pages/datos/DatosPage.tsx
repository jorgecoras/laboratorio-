import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { datosApi } from '../../api/datos.api';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { ModuleSummaryCards } from '../../components/layout/ModuleSummaryCards';
import { ModuleTabs } from '../../components/layout/ModuleTabs';

const tabs = [
  { value: 'historial', label: 'Historial PDFs' },
  { value: 'registros', label: 'Registros ML' },
] as const;

// ─── Badge de formato ─────────────────────────────────────────────────────────
const FormatoBadge = ({ formato }: { formato: string }) => (
  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
    formato === 'pdf' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
  }`}>
    {formato}
  </span>
);

// ─── Historial PDFs por año ───────────────────────────────────────────────────
const HistorialPDFs = () => {
  const [anioActivo, setAnioActivo] = useState<string>('2026');
  const [busqueda, setBusqueda] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['datos-pdfs'],
    queryFn: datosApi.getCotizacionesHistoricas,
  });

  const anios = data ? Object.keys(data.por_anio).sort((a, b) => Number(b) - Number(a)) : [];
  const archivos = data?.por_anio[anioActivo] ?? [];
  const filtrados = archivos.filter((a) =>
    a.archivo.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (isLoading) return <div className="py-12 text-center text-slate-500">Cargando archivos...</div>;

  return (
    <div className="space-y-4">
      {/* Resumen por año */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {anios.map((anio) => (
          <button
            key={anio}
            onClick={() => { setAnioActivo(anio); setBusqueda(''); }}
            className={`rounded-xl border p-4 text-left transition-colors ${
              anioActivo === anio
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <p className={`text-lg font-bold ${anioActivo === anio ? 'text-blue-700' : 'text-slate-800'}`}>
              {anio}
            </p>
            <p className="text-xs text-slate-500">{data?.por_anio[anio].length} archivos</p>
          </button>
        ))}
      </div>

      {/* Buscador */}
      <div className="relative">
        <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 text-sm">🔍</span>
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar archivo..."
          className="w-full rounded-lg border border-slate-200 pl-9 pr-4 py-2.5 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {/* Tabla de archivos */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-700">
            Cotizaciones {anioActivo}
          </h3>
          <span className="text-xs text-slate-500">{filtrados.length} archivos</span>
        </div>

        {filtrados.length === 0 ? (
          <div className="py-10 text-center text-slate-400 text-sm">
            No se encontraron archivos.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtrados.map((item) => (
              <div key={item.archivo} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-lg shrink-0">
                    {item.formato === 'pdf' ? '📄' : '📝'}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{item.archivo}</p>
                    <FormatoBadge formato={item.formato} />
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {/* Ver en navegador */}
                  <a
                    href={datosApi.urlPDF(anioActivo, item.archivo)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                    title="Abrir en el navegador"
                  >
                    👁️ Ver
                  </a>
                  {/* Descargar */}
                  <a
                    href={datosApi.urlDescarga(anioActivo, item.archivo)}
                    download={item.archivo}
                    className="flex items-center gap-1 rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                    title="Descargar"
                  >
                    ⬇️ Descargar
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Registros ML ─────────────────────────────────────────────────────────────
const RegistrosML = () => {
  const { data: registros = [], isLoading } = useQuery({
    queryKey: ['datos-registros'],
    queryFn: datosApi.getRegistros,
  });

  if (isLoading) return <div className="py-12 text-center text-slate-500">Cargando registros...</div>;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-semibold text-slate-700">Registros de entrenamiento ML</h3>
        <span className="rounded-full bg-violet-100 text-violet-700 px-3 py-1 text-xs font-semibold">
          {registros.length} registros
        </span>
      </div>
      {registros.length === 0 ? (
        <div className="py-10 text-center text-slate-400 text-sm">Sin registros.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs">
              <tr>
                <th className="px-4 py-3">Archivo</th>
                <th className="px-4 py-3">Año</th>
                <th className="px-4 py-3">Monto (S/)</th>
                <th className="px-4 py-3">Procesado</th>
              </tr>
            </thead>
            <tbody>
              {registros.slice(0, 100).map((r) => {
                const raw = r.datos_raw as Record<string, unknown> | null;
                return (
                  <tr key={r.id_registro_captura} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-medium text-slate-700 max-w-xs truncate">
                      {String(raw?.archivo ?? '—')}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{String(raw?.anio ?? '—')}</td>
                    <td className="px-4 py-2.5 text-slate-600">
                      {raw?.target ? `S/ ${Number(raw.target).toLocaleString('es-PE')}` : '—'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        r.procesado ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {r.procesado ? 'Sí' : 'No'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ─── Página principal ─────────────────────────────────────────────────────────
export const DatosPage = () => {
  const [tab, setTab] = useState<'historial' | 'registros'>('historial');

  const { data: resumen } = useQuery({
    queryKey: ['datos-resumen'],
    queryFn: datosApi.getResumen,
  });

  const { data: pdfs } = useQuery({
    queryKey: ['datos-pdfs'],
    queryFn: datosApi.getCotizacionesHistoricas,
  });

  return (
    <div className="p-8 space-y-6">
      <ModulePageHeader
        title="Datos"
        eyebrow="MÓDULO"
        accentClassName="text-amber-600"
        description="Historial de cotizaciones históricas usadas para entrenar el modelo ML."
      />

      <ModuleSummaryCards items={[
        { label: 'PDFs históricos', value: pdfs?.total ?? 0 },
        { label: 'Registros ML', value: resumen?.registros ?? 0 },
        { label: 'Fuentes', value: resumen?.fuentes ?? 0 },
        { label: 'Lotes cargados', value: resumen?.lotes ?? 0 },
      ]} />

      <ModuleTabs<typeof tab> tabs={tabs} activeTab={tab} onChange={setTab} />

      {tab === 'historial' && <HistorialPDFs />}
      {tab === 'registros' && <RegistrosML />}
    </div>
  );
};
