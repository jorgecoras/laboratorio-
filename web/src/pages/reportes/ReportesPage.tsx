import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reportesApi } from '../../api/reportes.api';
import { ModalForm } from '../../components/ui/ModalForm';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { ModuleSummaryCards } from '../../components/layout/ModuleSummaryCards';
import { ModuleTabs } from '../../components/layout/ModuleTabs';

const tabs = [
  { value: 'reportes', label: 'Reportes' },
  { value: 'indicadores', label: 'Indicadores' },
  { value: 'consultas', label: 'Consultas' },
] as const;

export const ReportesPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'reportes' | 'indicadores' | 'consultas'>('reportes');
  const [reporteForm, setReporteForm] = useState({ tipo: '', url_archivo: '', parametros: '{}' });
  const [indicadorForm, setIndicadorForm] = useState({ nombre: '', valor: '', periodo: '', fecha: '' });
  const [consultaForm, setConsultaForm] = useState({ nombre: '', query_json: '{"filtro":"ultimo_mes"}' });

  const { data: reportes = [] } = useQuery({ queryKey: ['reportes-generados'], queryFn: reportesApi.getReportes });
  const { data: indicadores = [] } = useQuery({ queryKey: ['reportes-indicadores'], queryFn: reportesApi.getIndicadores });
  const { data: consultas = [] } = useQuery({ queryKey: ['reportes-consultas'], queryFn: reportesApi.getConsultas });

  const createReporteMutation = useMutation({
    mutationFn: reportesApi.createReporte,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportes-generados'] });
      setReporteForm({ tipo: '', url_archivo: '', parametros: '{}' });
    },
  });

  const createIndicadorMutation = useMutation({
    mutationFn: reportesApi.createIndicador,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportes-indicadores'] });
      setIndicadorForm({ nombre: '', valor: '', periodo: '', fecha: '' });
    },
  });

  const createConsultaMutation = useMutation({
    mutationFn: reportesApi.createConsulta,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reportes-consultas'] });
      setConsultaForm({ nombre: '', query_json: '{"filtro":"ultimo_mes"}' });
    },
  });

  return (
    <div className="p-8 space-y-8">
      <ModulePageHeader title="Reportes" accentClassName="text-violet-600" />
      <ModuleSummaryCards columnsClassName="grid-cols-2 md:grid-cols-3" items={[
        { label: 'Reportes', value: reportes.length },
        { label: 'Indicadores', value: indicadores.length },
        { label: 'Consultas', value: consultas.length },
      ]} />
      <ModuleTabs<typeof tab> tabs={tabs} activeTab={tab} onChange={setTab} />

      {tab === 'reportes' && (
        <div className="space-y-4">
          <ModalForm title="Generar reporte" triggerLabel="Nuevo reporte">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => {
            event.preventDefault();
            createReporteMutation.mutate({
              tipo: reporteForm.tipo,
              url_archivo: reporteForm.url_archivo || undefined,
              parametros: reporteForm.parametros ? JSON.parse(reporteForm.parametros) : undefined,
            });
          }}>
            <h2 className="text-lg font-semibold text-slate-800">Generar reporte</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={reporteForm.tipo} onChange={(e) => setReporteForm({ ...reporteForm, tipo: e.target.value })} placeholder="Tipo de reporte" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={reporteForm.url_archivo} onChange={(e) => setReporteForm({ ...reporteForm, url_archivo: e.target.value })} placeholder="URL del archivo" />
            <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2" value={reporteForm.parametros} onChange={(e) => setReporteForm({ ...reporteForm, parametros: e.target.value })} rows={4} placeholder='{"periodo": "mes", "cliente": "all"}' />
            <button type="submit" className="w-full rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700">Guardar</button>
          </form>
          </ModalForm>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Tipo</th><th className="px-4 py-3">Archivo</th><th className="px-4 py-3">Creado</th></tr></thead><tbody>{reportes.map((item) => (<tr key={item.id_reporte} className="border-t border-slate-200"><td className="px-4 py-3 font-medium text-slate-700">{item.tipo}</td><td className="px-4 py-3">{item.url_archivo ?? 'N/A'}</td><td className="px-4 py-3">{new Date(item.creado_en).toLocaleString()}</td></tr>))}</tbody></table>
          </div>
        </div>
      )}

      {tab === 'indicadores' && (
        <div className="space-y-4">
          <ModalForm title="Registrar indicador" triggerLabel="Nuevo indicador">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => {
            event.preventDefault();
            createIndicadorMutation.mutate({
              nombre: indicadorForm.nombre,
              valor: Number(indicadorForm.valor),
              periodo: indicadorForm.periodo,
              fecha: indicadorForm.fecha || undefined,
            });
          }}>
            <h2 className="text-lg font-semibold text-slate-800">Registrar indicador</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={indicadorForm.nombre} onChange={(e) => setIndicadorForm({ ...indicadorForm, nombre: e.target.value })} placeholder="Nombre" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={indicadorForm.valor} onChange={(e) => setIndicadorForm({ ...indicadorForm, valor: e.target.value })} placeholder="Valor" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={indicadorForm.periodo} onChange={(e) => setIndicadorForm({ ...indicadorForm, periodo: e.target.value })} placeholder="Periodo" />
            <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={indicadorForm.fecha} onChange={(e) => setIndicadorForm({ ...indicadorForm, fecha: e.target.value })} />
            <button type="submit" className="w-full rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700">Guardar</button>
          </form>
          </ModalForm>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Nombre</th><th className="px-4 py-3">Valor</th><th className="px-4 py-3">Periodo</th></tr></thead><tbody>{indicadores.map((item) => (<tr key={item.id_indicador} className="border-t border-slate-200"><td className="px-4 py-3 font-medium text-slate-700">{item.nombre}</td><td className="px-4 py-3">{item.valor}</td><td className="px-4 py-3">{item.periodo}</td></tr>))}</tbody></table>
          </div>
        </div>
      )}

      {tab === 'consultas' && (
        <div className="space-y-4">
          <ModalForm title="Guardar consulta" triggerLabel="Nueva consulta">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => {
            event.preventDefault();
            createConsultaMutation.mutate({
              nombre: consultaForm.nombre,
              query_json: consultaForm.query_json ? JSON.parse(consultaForm.query_json) : {},
            });
          }}>
            <h2 className="text-lg font-semibold text-slate-800">Guardar consulta</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={consultaForm.nombre} onChange={(e) => setConsultaForm({ ...consultaForm, nombre: e.target.value })} placeholder="Nombre" />
            <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2" value={consultaForm.query_json} onChange={(e) => setConsultaForm({ ...consultaForm, query_json: e.target.value })} rows={4} placeholder='{"tablas":["inventario_Item"],"filtro":{"activo":true}}' />
            <button type="submit" className="w-full rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700">Guardar</button>
          </form>
          </ModalForm>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Nombre</th><th className="px-4 py-3">Creado</th></tr></thead><tbody>{consultas.map((item) => (<tr key={item.id_consulta_guardada} className="border-t border-slate-200"><td className="px-4 py-3 font-medium text-slate-700">{item.nombre}</td><td className="px-4 py-3">{new Date(item.creado_en).toLocaleString()}</td></tr>))}</tbody></table>
          </div>
        </div>
      )}
    </div>
  );
};
