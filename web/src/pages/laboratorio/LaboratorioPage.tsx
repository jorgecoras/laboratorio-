import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PDFDownloadLink, PDFViewer } from '@react-pdf/renderer';
import { laboratorioApi } from '../../api/laboratorio.api';
import { ConfirmAction, IconButton, ModalForm } from '../../components/ui/ModalForm';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { ModuleSummaryCards } from '../../components/layout/ModuleSummaryCards';
import { ModuleTabs } from '../../components/layout/ModuleTabs';
import { CotizacionPDFDoc } from '../pdf/CotizacionPDF';
import { cotizacionFromInforme } from '../pdf/cotizacionFromInforme';

const tabs = [
  { value: 'parametros', label: 'Parámetros' },
  { value: 'muestras', label: 'Muestras' },
  { value: 'analisis', label: 'Análisis' },
  { value: 'resultados', label: 'Resultados' },
  { value: 'informes', label: 'Informes' },
] as const;

export const LaboratorioPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'parametros' | 'muestras' | 'analisis' | 'resultados' | 'informes'>('informes');
  const [previewInformeId, setPreviewInformeId] = useState<string | null>(null);
  const [editingParametroId, setEditingParametroId] = useState<string | null>(null);
  const [editingResultadoId, setEditingResultadoId] = useState<string | null>(null);
  const [parametroForm, setParametroForm] = useState({ codigo: '', nombre: '', unidad: '', metodo: '', activo: true });
  const [muestraForm, setMuestraForm] = useState({ codigo: '', id_orden_servicio: '', descripcion: '', estado: 'recibida' });
  const [analisisForm, setAnalisisForm] = useState({ id_orden_servicio: '', id_muestra: '', id_parametro: '', estado: 'pendiente', fecha_programada: '' });
  const [resultadoForm, setResultadoForm] = useState({
    id_informe: '',
    id_analisis_programado: '',
    valor_resultado: '',
    conforme: '',
    observaciones: '',
  });

  const { data: parametros = [] } = useQuery({ queryKey: ['laboratorio-parametros'], queryFn: laboratorioApi.getParametros });
  const { data: muestras = [] } = useQuery({ queryKey: ['laboratorio-muestras'], queryFn: laboratorioApi.getMuestras });
  const { data: analisis = [] } = useQuery({ queryKey: ['laboratorio-analisis'], queryFn: laboratorioApi.getAnalisis });
  const {
    data: informes = [],
    error: informesError,
    isLoading: informesLoading,
    refetch: refetchInformes,
  } = useQuery({
    queryKey: ['laboratorio-informes'],
    queryFn: laboratorioApi.getInformes,
    refetchInterval: 15000,
  });
  const {
    data: resultados = [],
    error: resultadosError,
    isLoading: resultadosLoading,
    refetch: refetchResultados,
  } = useQuery({ queryKey: ['laboratorio-resultados'], queryFn: laboratorioApi.getResultados });

  const saveParametroMutation = useMutation({
    mutationFn: () =>
      editingParametroId
        ? laboratorioApi.updateParametro(editingParametroId, parametroForm)
        : laboratorioApi.createParametro(parametroForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['laboratorio-parametros'] });
      setParametroForm({ codigo: '', nombre: '', unidad: '', metodo: '', activo: true });
      setEditingParametroId(null);
    },
  });

  const deleteParametroMutation = useMutation({
    mutationFn: laboratorioApi.deleteParametro,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['laboratorio-parametros'] }),
  });

  const createMuestraMutation = useMutation({
    mutationFn: laboratorioApi.createMuestra,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['laboratorio-muestras'] });
      setMuestraForm({ codigo: '', id_orden_servicio: '', descripcion: '', estado: 'recibida' });
    },
  });

  const createAnalisisMutation = useMutation({
    mutationFn: laboratorioApi.createAnalisis,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['laboratorio-analisis'] });
      setAnalisisForm({ id_orden_servicio: '', id_muestra: '', id_parametro: '', estado: 'pendiente', fecha_programada: '' });
    },
  });

  const updateInformeMutation = useMutation({
    mutationFn: ({ id, estado }: { id: string; estado: string }) =>
      laboratorioApi.updateInforme(id, { estado }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['laboratorio-informes'] });
      queryClient.invalidateQueries({ queryKey: ['portal-entregas'] });
    },
  });
  const backfillReportsMutation = useMutation({
    mutationFn: laboratorioApi.generateMissingApprovedReports,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['laboratorio-informes'] }),
  });
  const saveResultadoMutation = useMutation({
    mutationFn: () => {
      const analysis = analisis.find((item) => item.id_analisis === resultadoForm.id_analisis_programado);
      if (!analysis) throw new Error('Selecciona un análisis válido.');

      const payload = {
        id_informe: resultadoForm.id_informe,
        id_muestra: analysis.id_muestra,
        id_analisis_programado: analysis.id_analisis,
        valor_resultado: resultadoForm.valor_resultado,
        conforme: resultadoForm.conforme === '' ? undefined : resultadoForm.conforme === 'true',
        observaciones: resultadoForm.observaciones || undefined,
      };
      return editingResultadoId
        ? laboratorioApi.updateResultado(editingResultadoId, payload)
        : laboratorioApi.createResultado(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['laboratorio-resultados'] });
      queryClient.invalidateQueries({ queryKey: ['laboratorio-informes'] });
      setEditingResultadoId(null);
      setResultadoForm({
        id_informe: '',
        id_analisis_programado: '',
        valor_resultado: '',
        conforme: '',
        observaciones: '',
      });
    },
  });

  const cards = [
    { label: 'Parámetros', value: parametros.length },
    { label: 'Muestras', value: muestras.length },
    { label: 'Análisis', value: analisis.length },
    { label: 'Informes', value: informes.length },
  ];
  const selectedInforme = informes.find((item) => item.id_informe === resultadoForm.id_informe);
  const analisisDelInforme = analisis.filter(
    (item) => item.id_orden_servicio === selectedInforme?.id_orden_servicio
  );
  const resultadosVisibles = resultadoForm.id_informe
    ? resultados.filter((item) => item.id_informe === resultadoForm.id_informe)
    : resultados;

  return (
    <div className="p-8 space-y-8">
      <ModulePageHeader title="Laboratorio" accentClassName="text-cyan-600" />
      <ModuleSummaryCards items={cards} />
      <ModuleTabs<typeof tab> tabs={tabs} activeTab={tab} onChange={setTab} />

      {tab === 'parametros' && (
        <div className="space-y-4">
          <ModalForm
            title={editingParametroId ? 'Editar parámetro' : 'Nuevo parámetro'}
            triggerLabel="Nuevo parámetro"
            open={Boolean(editingParametroId)}
            onOpen={() => {
              setEditingParametroId(null);
              setParametroForm({ codigo: '', nombre: '', unidad: '', metodo: '', activo: true });
            }}
            onClose={() => {
              setEditingParametroId(null);
              setParametroForm({ codigo: '', nombre: '', unidad: '', metodo: '', activo: true });
            }}
          >
          <form
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            onSubmit={(event) => {
              event.preventDefault();
              saveParametroMutation.mutate();
            }}
          >
            <h2 className="text-lg font-semibold text-slate-800">{editingParametroId ? 'Editar parámetro' : 'Nuevo parámetro'}</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={parametroForm.codigo} onChange={(e) => setParametroForm({ ...parametroForm, codigo: e.target.value })} placeholder="Código" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={parametroForm.nombre} onChange={(e) => setParametroForm({ ...parametroForm, nombre: e.target.value })} placeholder="Nombre" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={parametroForm.unidad} onChange={(e) => setParametroForm({ ...parametroForm, unidad: e.target.value })} placeholder="Unidad" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={parametroForm.metodo} onChange={(e) => setParametroForm({ ...parametroForm, metodo: e.target.value })} placeholder="Método" />
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={parametroForm.activo} onChange={(e) => setParametroForm({ ...parametroForm, activo: e.target.checked })} />
              Activo
            </label>
            {saveParametroMutation.isError && (
              <p role="alert" className="text-sm text-red-600">
                {saveParametroMutation.error instanceof Error ? saveParametroMutation.error.message : 'No se pudo guardar el parámetro.'}
              </p>
            )}
            <button type="submit" disabled={saveParametroMutation.isPending} className="w-full rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700 disabled:opacity-60">
              {saveParametroMutation.isPending ? 'Guardando…' : editingParametroId ? 'Guardar cambios' : 'Guardar parámetro'}
            </button>
          </form>
          </ModalForm>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Unidad</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {parametros.map((item) => (
                  <tr key={item.id_parametro} className="border-t border-slate-200">
                    <td className="px-4 py-3 font-medium text-slate-700">{item.codigo}</td>
                    <td className="px-4 py-3">{item.nombre}</td>
                    <td className="px-4 py-3">{item.unidad ?? '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs ${item.activo ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                        {item.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <IconButton
                          label="Editar parámetro"
                          onClick={() => {
                            setEditingParametroId(item.id_parametro);
                            setParametroForm({
                              codigo: item.codigo,
                              nombre: item.nombre,
                              unidad: item.unidad ?? '',
                              metodo: item.metodo ?? '',
                              activo: item.activo,
                            });
                          }}
                        />
                        <ConfirmAction
                          label="Eliminar parámetro"
                          description={`¿Desactivar el parámetro ${item.nombre}?`}
                          onConfirm={() => deleteParametroMutation.mutateAsync(item.id_parametro)}
                          pending={deleteParametroMutation.isPending}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'muestras' && (
        <div className="space-y-4">
          <ModalForm title="Registrar muestra" triggerLabel="Registrar muestra">
          <form
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            onSubmit={(event) => {
              event.preventDefault();
              createMuestraMutation.mutate({
                codigo: muestraForm.codigo,
                id_orden_servicio: muestraForm.id_orden_servicio,
                descripcion: muestraForm.descripcion || undefined,
                estado: muestraForm.estado,
              });
            }}
          >
            <h2 className="text-lg font-semibold text-slate-800">Registrar muestra</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={muestraForm.codigo} onChange={(e) => setMuestraForm({ ...muestraForm, codigo: e.target.value })} placeholder="Código de muestra" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={muestraForm.id_orden_servicio} onChange={(e) => setMuestraForm({ ...muestraForm, id_orden_servicio: e.target.value })} placeholder="ID orden de servicio" />
            <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2" value={muestraForm.descripcion} onChange={(e) => setMuestraForm({ ...muestraForm, descripcion: e.target.value })} placeholder="Descripción" rows={4} />
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={muestraForm.estado} onChange={(e) => setMuestraForm({ ...muestraForm, estado: e.target.value })}>
              <option value="recibida">Recibida</option>
              <option value="en_analisis">En análisis</option>
              <option value="analizada">Analizada</option>
            </select>
            <button type="submit" className="w-full rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700">
              Guardar muestra
            </button>
          </form>
          </ModalForm>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Orden</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Recepción</th>
                </tr>
              </thead>
              <tbody>
                {muestras.map((item) => (
                  <tr key={item.id_muestra} className="border-t border-slate-200">
                    <td className="px-4 py-3 font-medium text-slate-700">{item.codigo}</td>
                    <td className="px-4 py-3">{item.id_orden_servicio}</td>
                    <td className="px-4 py-3">{item.estado}</td>
                    <td className="px-4 py-3">{new Date(item.fecha_recepcion).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'analisis' && (
        <div className="space-y-4">
          <ModalForm title="Programar análisis" triggerLabel="Programar análisis">
          <form
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            onSubmit={(event) => {
              event.preventDefault();
              createAnalisisMutation.mutate({
                id_orden_servicio: analisisForm.id_orden_servicio,
                id_muestra: analisisForm.id_muestra,
                id_parametro: analisisForm.id_parametro,
                estado: analisisForm.estado,
                fecha_programada: analisisForm.fecha_programada || undefined,
              });
            }}
          >
            <h2 className="text-lg font-semibold text-slate-800">Programar análisis</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={analisisForm.id_orden_servicio} onChange={(e) => setAnalisisForm({ ...analisisForm, id_orden_servicio: e.target.value })} placeholder="ID orden servicio" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={analisisForm.id_muestra} onChange={(e) => setAnalisisForm({ ...analisisForm, id_muestra: e.target.value })} placeholder="ID muestra" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={analisisForm.id_parametro} onChange={(e) => setAnalisisForm({ ...analisisForm, id_parametro: e.target.value })} placeholder="ID parámetro" />
            <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={analisisForm.fecha_programada} onChange={(e) => setAnalisisForm({ ...analisisForm, fecha_programada: e.target.value })} />
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={analisisForm.estado} onChange={(e) => setAnalisisForm({ ...analisisForm, estado: e.target.value })}>
              <option value="pendiente">Pendiente</option>
              <option value="en_proceso">En proceso</option>
              <option value="completado">Completado</option>
            </select>
            <button type="submit" className="w-full rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700">
              Programar análisis
            </button>
          </form>
          </ModalForm>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Muestra</th>
                  <th className="px-4 py-3">Parámetro</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {analisis.map((item) => (
                  <tr key={item.id_analisis} className="border-t border-slate-200">
                    <td className="px-4 py-3">{item.muestra?.codigo ?? item.id_muestra}</td>
                    <td className="px-4 py-3">{item.parametro?.nombre ?? item.id_parametro}</td>
                    <td className="px-4 py-3">{item.estado}</td>
                    <td className="px-4 py-3">{item.fecha_programada ? new Date(item.fecha_programada).toLocaleDateString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'resultados' && (
        <div className="space-y-4">
          <form
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            onSubmit={(event) => {
              event.preventDefault();
              saveResultadoMutation.mutate();
            }}
          >
            <h2 className="text-lg font-semibold text-slate-800">
              {editingResultadoId ? 'Ajustar resultado' : 'Registrar resultado'}
            </h2>
            <select
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              value={resultadoForm.id_informe}
              onChange={(event) => setResultadoForm({
                ...resultadoForm,
                id_informe: event.target.value,
                id_analisis_programado: '',
              })}
            >
              <option value="">Selecciona el informe</option>
              {informes.filter((item) => item.estado !== 'emitido').map((item) => (
                <option key={item.id_informe} value={item.id_informe}>{item.codigo}</option>
              ))}
            </select>
            <select
              required
              disabled={!resultadoForm.id_informe}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 disabled:bg-slate-100"
              value={resultadoForm.id_analisis_programado}
              onChange={(event) => setResultadoForm({ ...resultadoForm, id_analisis_programado: event.target.value })}
            >
              <option value="">Selecciona muestra y análisis</option>
              {analisisDelInforme.map((item) => (
                <option key={item.id_analisis} value={item.id_analisis}>
                  {item.muestra?.codigo ?? item.id_muestra} — {item.parametro?.nombre ?? item.id_parametro}
                </option>
              ))}
            </select>
            <input
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              value={resultadoForm.valor_resultado}
              onChange={(event) => setResultadoForm({ ...resultadoForm, valor_resultado: event.target.value })}
              placeholder="Resultado"
            />
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              value={resultadoForm.conforme}
              onChange={(event) => setResultadoForm({ ...resultadoForm, conforme: event.target.value })}
            >
              <option value="">Conformidad sin evaluar</option>
              <option value="true">Conforme</option>
              <option value="false">No conforme</option>
            </select>
            <textarea
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              value={resultadoForm.observaciones}
              onChange={(event) => setResultadoForm({ ...resultadoForm, observaciones: event.target.value })}
              placeholder="Observaciones"
              rows={3}
            />
            {saveResultadoMutation.error && (
              <p role="alert" className="text-sm text-red-600">{saveResultadoMutation.error.message}</p>
            )}
            <div className="flex gap-2">
              {editingResultadoId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingResultadoId(null);
                    setResultadoForm({
                      id_informe: '',
                      id_analisis_programado: '',
                      valor_resultado: '',
                      conforme: '',
                      observaciones: '',
                    });
                  }}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancelar ajuste
                </button>
              )}
              <button
                type="submit"
                disabled={saveResultadoMutation.isPending || !analisisDelInforme.length}
                className="w-full rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700 disabled:opacity-60"
              >
                {saveResultadoMutation.isPending ? 'Guardando…' : editingResultadoId ? 'Guardar ajuste' : 'Registrar resultado'}
              </button>
            </div>
          </form>

          {resultadosError && (
            <div role="alert" className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <span>No se pudieron cargar los resultados. Verifica la conexión con el servidor e inténtalo de nuevo.</span>
              <button
                type="button"
                onClick={() => { void refetchResultados(); }}
                className="shrink-0 font-semibold underline"
              >
                Reintentar
              </button>
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Informe</th>
                  <th className="px-4 py-3">Muestra</th>
                  <th className="px-4 py-3">Parámetro</th>
                  <th className="px-4 py-3">Resultado</th>
                  <th className="px-4 py-3">Conformidad</th>
                  <th className="px-4 py-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                {resultadosVisibles.length === 0 && !resultadosError ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      {resultadosLoading
                        ? 'Cargando resultados…'
                        : informes.length === 0
                          ? 'Crea primero un informe para poder registrar sus resultados.'
                          : 'Aún no hay resultados registrados. Selecciona un informe y registra sus análisis.'}
                    </td>
                  </tr>
                ) : resultadosVisibles.map((item) => (
                  <tr key={item.id_resultado} className="border-t border-slate-200">
                    <td className="px-4 py-3">{item.informe?.codigo ?? item.id_informe}</td>
                    <td className="px-4 py-3">{item.muestra?.codigo ?? item.id_muestra}</td>
                    <td className="px-4 py-3">{item.analisis_programado?.parametro?.nombre ?? item.id_analisis_programado}</td>
                    <td className="px-4 py-3">{item.valor_resultado || 'Pendiente'}</td>
                    <td className="px-4 py-3">
                      {item.conforme === null || item.conforme === undefined
                        ? 'Sin evaluar'
                        : item.conforme ? 'Conforme' : 'No conforme'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {item.informe?.estado !== 'emitido' && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingResultadoId(item.id_resultado);
                            setResultadoForm({
                              id_informe: item.id_informe,
                              id_analisis_programado: item.id_analisis_programado,
                              valor_resultado: item.valor_resultado ?? '',
                              conforme: item.conforme === null || item.conforme === undefined
                                ? ''
                                : item.conforme ? 'true' : 'false',
                              observaciones: item.observaciones ?? '',
                            });
                          }}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Ajustar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'informes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-600">
              Al aprobar una cotización, el borrador se genera automáticamente.
            </p>
            <button
              type="button"
              disabled={backfillReportsMutation.isPending}
              onClick={() => backfillReportsMutation.mutate()}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {backfillReportsMutation.isPending ? 'Buscando aprobaciones…' : 'Preparar aprobaciones anteriores'}
            </button>
          </div>
          {backfillReportsMutation.error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {backfillReportsMutation.error.message}
            </p>
          )}
          {backfillReportsMutation.data && (
            <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              {backfillReportsMutation.data.created === 0
                ? 'No había aprobaciones anteriores pendientes de informe.'
                : `Se prepararon ${backfillReportsMutation.data.created} informe(s) borrador.`}
            </p>
          )}
          {informesError && (
            <div role="alert" className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <span>No se pudieron cargar los informes. Verifica la conexión con el servidor.</span>
              <button
                type="button"
                onClick={() => { void refetchInformes(); }}
                className="shrink-0 font-semibold underline"
              >
                Reintentar
              </button>
            </div>
          )}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {updateInformeMutation.error && (
              <p role="alert" className="border-b border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {updateInformeMutation.error.message}
              </p>
            )}
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Orden</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Documento</th>
                  <th className="px-4 py-3">Creado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {informes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                      {informesLoading
                        ? 'Cargando informes…'
                        : informesError
                          ? 'No se pudo consultar la lista de informes.'
                          : 'Al aprobarse una cotización, el borrador del informe aparecerá aquí automáticamente.'}
                    </td>
                  </tr>
                ) : informes.map((item) => {
                  const cotizacionPdf = cotizacionFromInforme(item);
                  return (
                  <tr key={item.id_informe} className="border-t border-slate-200">
                    <td className="px-4 py-3 font-medium text-slate-700">{item.codigo}</td>
                    <td className="px-4 py-3">
                      {item.orden_servicio?.codigo ?? item.id_orden_servicio}
                      {item.orden_servicio?.version_cotizacion?.cotizacion?.cliente?.razon_social && (
                        <span className="block text-xs text-slate-500">
                          {item.orden_servicio.version_cotizacion.cotizacion.cliente.razon_social}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {item.estado === 'emitido' ? 'Enviado al cliente' : item.estado}
                    </td>
                    <td className="px-4 py-3">PDF de cotización</td>
                    <td className="px-4 py-3">{new Date(item.creado_en).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        {cotizacionPdf && (
                          <>
                            <button
                              type="button"
                              onClick={() => setPreviewInformeId(
                                previewInformeId === item.id_informe ? null : item.id_informe
                              )}
                              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              {previewInformeId === item.id_informe ? 'Cerrar PDF' : 'Ver PDF'}
                            </button>
                            <PDFDownloadLink
                              document={<CotizacionPDFDoc cotizacion={cotizacionPdf} />}
                              fileName={`${cotizacionPdf.codigo}.pdf`}
                              className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                            >
                              {({ loading }) => loading ? 'Preparando…' : 'Descargar PDF'}
                            </PDFDownloadLink>
                          </>
                        )}
                        {item.estado !== 'emitido' && (
                          <button
                            type="button"
                            disabled={updateInformeMutation.isPending}
                            onClick={() => {
                              if (window.confirm(`¿Enviar el informe ${item.codigo} al portal del cliente?`)) {
                                updateInformeMutation.mutate({ id: item.id_informe, estado: 'emitido' });
                              }
                            }}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            Enviar informe al cliente
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {previewInformeId && (() => {
            const informe = informes.find((item) => item.id_informe === previewInformeId);
            const cotizacionPdf = informe ? cotizacionFromInforme(informe) : undefined;
            return cotizacionPdf ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-3 font-semibold text-slate-700">
                  Vista previa — {cotizacionPdf.codigo}
                </div>
                <div style={{ height: '720px' }}>
                  <PDFViewer width="100%" height="100%" style={{ border: 'none' }}>
                    <CotizacionPDFDoc cotizacion={cotizacionPdf} />
                  </PDFViewer>
                </div>
              </div>
            ) : null;
          })()}
        </div>
      )}
    </div>
  );
};
