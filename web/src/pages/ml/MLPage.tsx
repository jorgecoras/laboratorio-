import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mlApi } from '../../api/ml.api';
import { ModalForm } from '../../components/ui/ModalForm';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { ModuleSummaryCards } from '../../components/layout/ModuleSummaryCards';
import { ModuleTabs } from '../../components/layout/ModuleTabs';

const tabs = [
  { value: 'datasets', label: 'Datasets' },
  { value: 'modelos', label: 'Modelos' },
  { value: 'predicciones', label: 'Predicciones' },
  { value: 'recomendaciones', label: 'Recomendaciones' },
] as const;

export const MLPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'datasets' | 'modelos' | 'predicciones' | 'recomendaciones'>('datasets');
  const [datasetForm, setDatasetForm] = useState({ codigo: '', nombre: '', descripcion: '' });
  const [modeloForm, setModeloForm] = useState({ id_dataset: '', nombre: '', tipo: 'regresion', estado: 'entrenando', version: '' });
  const [prediccionForm, setPrediccionForm] = useState({ id_modelo: '', id_version_cotizacion: '', id_item: '', valor_predicho: '', confianza: '', features_usadas: '' });
  const [recomendacionForm, setRecomendacionForm] = useState({ id_prediccion: '', id_item: '', id_almacen: '', cantidad_sugerida: '', estado: 'pendiente', id_requerimiento: '' });

  const { data: datasets = [] } = useQuery({ queryKey: ['ml-datasets'], queryFn: mlApi.getDatasets });
  const { data: modelos = [] } = useQuery({ queryKey: ['ml-modelos'], queryFn: mlApi.getModelos });
  const { data: predicciones = [] } = useQuery({ queryKey: ['ml-predicciones'], queryFn: mlApi.getPredicciones });
  const { data: recomendaciones = [] } = useQuery({ queryKey: ['ml-recomendaciones'], queryFn: mlApi.getRecomendaciones });

  const createDatasetMutation = useMutation({ mutationFn: mlApi.createDataset, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['ml-datasets'] }); setDatasetForm({ codigo: '', nombre: '', descripcion: '' }); } });
  const createModeloMutation = useMutation({ mutationFn: mlApi.createModelo, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['ml-modelos'] }); setModeloForm({ id_dataset: '', nombre: '', tipo: 'regresion', estado: 'entrenando', version: '' }); } });
  const createPrediccionMutation = useMutation({ mutationFn: mlApi.createPrediccion, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['ml-predicciones'] }); setPrediccionForm({ id_modelo: '', id_version_cotizacion: '', id_item: '', valor_predicho: '', confianza: '', features_usadas: '' }); } });
  const createRecomendacionMutation = useMutation({ mutationFn: mlApi.createRecomendacion, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['ml-recomendaciones'] }); setRecomendacionForm({ id_prediccion: '', id_item: '', id_almacen: '', cantidad_sugerida: '', estado: 'pendiente', id_requerimiento: '' }); } });

  return (
    <div className="p-8 space-y-8">
      <ModulePageHeader title="Machine Learning" accentClassName="text-fuchsia-600" />
      <ModuleSummaryCards items={[
        { label: 'Datasets', value: datasets.length },
        { label: 'Modelos', value: modelos.length },
        { label: 'Predicciones', value: predicciones.length },
        { label: 'Recomendaciones', value: recomendaciones.length },
      ]} />
      <ModuleTabs<typeof tab> tabs={tabs} activeTab={tab} onChange={setTab} />

      {tab === 'datasets' && (
        <div className="space-y-4">
          <ModalForm title="Crear dataset" triggerLabel="Nuevo dataset">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); createDatasetMutation.mutate({ codigo: datasetForm.codigo, nombre: datasetForm.nombre, descripcion: datasetForm.descripcion || undefined }); }}>
            <h2 className="text-lg font-semibold text-slate-800">Crear dataset</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={datasetForm.codigo} onChange={(e) => setDatasetForm({ ...datasetForm, codigo: e.target.value })} placeholder="Código" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={datasetForm.nombre} onChange={(e) => setDatasetForm({ ...datasetForm, nombre: e.target.value })} placeholder="Nombre" />
            <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2" value={datasetForm.descripcion} onChange={(e) => setDatasetForm({ ...datasetForm, descripcion: e.target.value })} placeholder="Descripción" rows={4} />
            <button type="submit" className="w-full rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-700">Guardar</button>
          </form>
          </ModalForm>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Código</th><th className="px-4 py-3">Nombre</th><th className="px-4 py-3">Descripción</th></tr></thead><tbody>{datasets.map((item) => (<tr key={item.id_dataset} className="border-t border-slate-200"><td className="px-4 py-3 font-medium text-slate-700">{item.codigo}</td><td className="px-4 py-3">{item.nombre}</td><td className="px-4 py-3">{item.descripcion ?? '-'}</td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab === 'modelos' && (
        <div className="space-y-4">
          <ModalForm title="Registrar modelo" triggerLabel="Nuevo modelo">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); createModeloMutation.mutate({ id_dataset: modeloForm.id_dataset, nombre: modeloForm.nombre, tipo: modeloForm.tipo, estado: modeloForm.estado, version: modeloForm.version || undefined }); }}>
            <h2 className="text-lg font-semibold text-slate-800">Registrar modelo</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={modeloForm.id_dataset} onChange={(e) => setModeloForm({ ...modeloForm, id_dataset: e.target.value })} placeholder="ID dataset" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={modeloForm.nombre} onChange={(e) => setModeloForm({ ...modeloForm, nombre: e.target.value })} placeholder="Nombre" />
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={modeloForm.tipo} onChange={(e) => setModeloForm({ ...modeloForm, tipo: e.target.value })}>
              <option value="regresion">Regresión</option>
              <option value="clasificacion">Clasificación</option>
              <option value="series_tiempo">Series de tiempo</option>
            </select>
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={modeloForm.estado} onChange={(e) => setModeloForm({ ...modeloForm, estado: e.target.value })}>
              <option value="entrenando">Entrenando</option>
              <option value="activo">Activo</option>
              <option value="deprecado">Deprecado</option>
            </select>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={modeloForm.version} onChange={(e) => setModeloForm({ ...modeloForm, version: e.target.value })} placeholder="Versión" />
            <button type="submit" className="w-full rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-700">Guardar modelo</button>
          </form>
          </ModalForm>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Nombre</th><th className="px-4 py-3">Tipo</th><th className="px-4 py-3">Estado</th></tr></thead><tbody>{modelos.map((item) => (<tr key={item.id_modelo} className="border-t border-slate-200"><td className="px-4 py-3 font-medium text-slate-700">{item.nombre}</td><td className="px-4 py-3">{item.tipo}</td><td className="px-4 py-3">{item.estado}</td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab === 'predicciones' && (
        <div className="space-y-4">
          <ModalForm title="Crear predicción" triggerLabel="Nueva predicción">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); createPrediccionMutation.mutate({ id_modelo: prediccionForm.id_modelo, id_version_cotizacion: prediccionForm.id_version_cotizacion || undefined, id_item: prediccionForm.id_item || undefined, valor_predicho: Number(prediccionForm.valor_predicho || 0), confianza: prediccionForm.confianza ? Number(prediccionForm.confianza) : undefined, features_usadas: prediccionForm.features_usadas ? JSON.parse(prediccionForm.features_usadas) : undefined }); }}>
            <h2 className="text-lg font-semibold text-slate-800">Crear predicción</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={prediccionForm.id_modelo} onChange={(e) => setPrediccionForm({ ...prediccionForm, id_modelo: e.target.value })} placeholder="ID modelo" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={prediccionForm.id_version_cotizacion} onChange={(e) => setPrediccionForm({ ...prediccionForm, id_version_cotizacion: e.target.value })} placeholder="ID versión cotización" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={prediccionForm.id_item} onChange={(e) => setPrediccionForm({ ...prediccionForm, id_item: e.target.value })} placeholder="ID item" />
            <input type="number" step="0.01" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={prediccionForm.valor_predicho} onChange={(e) => setPrediccionForm({ ...prediccionForm, valor_predicho: e.target.value })} placeholder="Valor predicho" />
            <input type="number" step="0.01" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={prediccionForm.confianza} onChange={(e) => setPrediccionForm({ ...prediccionForm, confianza: e.target.value })} placeholder="Confianza" />
            <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2" value={prediccionForm.features_usadas} onChange={(e) => setPrediccionForm({ ...prediccionForm, features_usadas: e.target.value })} placeholder='JSON de features, ej: {"temperatura": 23}' rows={4} />
            <button type="submit" className="w-full rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-700">Guardar predicción</button>
          </form>
          </ModalForm>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Modelo</th><th className="px-4 py-3">Valor</th><th className="px-4 py-3">Confianza</th></tr></thead><tbody>{predicciones.map((item) => (<tr key={item.id_prediccion} className="border-t border-slate-200"><td className="px-4 py-3">{item.modelo?.nombre ?? item.id_modelo}</td><td className="px-4 py-3">{Number(item.valor_predicho).toFixed(2)}</td><td className="px-4 py-3">{item.confianza ? Number(item.confianza).toFixed(2) : '-'}</td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab === 'recomendaciones' && (
        <div className="space-y-4">
          <ModalForm title="Crear recomendación" triggerLabel="Nueva recomendación">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); createRecomendacionMutation.mutate({ id_prediccion: recomendacionForm.id_prediccion, id_item: recomendacionForm.id_item, id_almacen: recomendacionForm.id_almacen, cantidad_sugerida: Number(recomendacionForm.cantidad_sugerida || 0), estado: recomendacionForm.estado, id_admin_revisor: undefined, id_requerimiento: recomendacionForm.id_requerimiento || undefined }); }}>
            <h2 className="text-lg font-semibold text-slate-800">Registrar recomendación</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={recomendacionForm.id_prediccion} onChange={(e) => setRecomendacionForm({ ...recomendacionForm, id_prediccion: e.target.value })} placeholder="ID predicción" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={recomendacionForm.id_item} onChange={(e) => setRecomendacionForm({ ...recomendacionForm, id_item: e.target.value })} placeholder="ID item" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={recomendacionForm.id_almacen} onChange={(e) => setRecomendacionForm({ ...recomendacionForm, id_almacen: e.target.value })} placeholder="ID almacén" />
            <input type="number" step="0.01" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={recomendacionForm.cantidad_sugerida} onChange={(e) => setRecomendacionForm({ ...recomendacionForm, cantidad_sugerida: e.target.value })} placeholder="Cantidad sugerida" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={recomendacionForm.id_requerimiento} onChange={(e) => setRecomendacionForm({ ...recomendacionForm, id_requerimiento: e.target.value })} placeholder="ID requerimiento" />
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={recomendacionForm.estado} onChange={(e) => setRecomendacionForm({ ...recomendacionForm, estado: e.target.value })}>
              <option value="pendiente">Pendiente</option>
              <option value="aprobada">Aprobada</option>
              <option value="rechazada">Rechazada</option>
              <option value="ejecutada">Ejecutada</option>
            </select>
            <button type="submit" className="w-full rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-700">Guardar recomendación</button>
          </form>
          </ModalForm>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Predicción</th><th className="px-4 py-3">Item</th><th className="px-4 py-3">Cantidad</th><th className="px-4 py-3">Estado</th></tr></thead><tbody>{recomendaciones.map((item) => (<tr key={item.id_recomendacion} className="border-t border-slate-200"><td className="px-4 py-3">{item.id_prediccion}</td><td className="px-4 py-3">{item.item?.nombre ?? item.id_item}</td><td className="px-4 py-3">{Number(item.cantidad_sugerida).toFixed(2)}</td><td className="px-4 py-3">{item.estado}</td></tr>))}</tbody></table></div>
        </div>
      )}
    </div>
  );
};
