import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { operacionApi } from '../../api/operacion.api';
import { ConfirmAction, IconButton, ModalForm } from '../../components/ui/ModalForm';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { ModuleSummaryCards } from '../../components/layout/ModuleSummaryCards';
import { ModuleTabs } from '../../components/layout/ModuleTabs';

const tabs = [
  { value: 'ordenes', label: 'Órdenes' },
  { value: 'costos', label: 'Costos' },
] as const;

export const OperacionPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'ordenes' | 'costos'>('ordenes');
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [ordenForm, setOrdenForm] = useState({ codigo: '', id_version_cotizacion: '', estado: 'programada', fecha_inicio: '', fecha_fin_estimada: '', fecha_fin_real: '' });
  const [costoForm, setCostoForm] = useState({ id_orden_servicio: '', concepto: '', monto: '', fecha: '' });

  const { data: ordenes = [] } = useQuery({
    queryKey: ['operacion-ordenes'],
    queryFn: operacionApi.getOrdenesServicio,
    refetchInterval: 5000,
  });
  const { data: costos = [] } = useQuery({ queryKey: ['operacion-costos'], queryFn: async () => {
    if (!ordenes[0]?.id_orden_servicio) return [];
    return operacionApi.getCostosReales(ordenes[0].id_orden_servicio);
  } });

  const createOrdenMutation = useMutation({
    mutationFn: (payload: Partial<Parameters<typeof operacionApi.createOrdenServicio>[0]>) =>
      editingOrderId
        ? operacionApi.updateOrdenServicio(editingOrderId, payload)
        : operacionApi.createOrdenServicio(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['operacion-ordenes'] });
      setOrdenForm({ codigo: '', id_version_cotizacion: '', estado: 'programada', fecha_inicio: '', fecha_fin_estimada: '', fecha_fin_real: '' });
      setEditingOrderId(null);
    },
  });

  const createCostoMutation = useMutation({
    mutationFn: operacionApi.createCostoReal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['operacion-costos'] });
      setCostoForm({ id_orden_servicio: '', concepto: '', monto: '', fecha: '' });
    },
  });

  return (
    <div className="p-8 space-y-8">
      <ModulePageHeader title="Operación" accentClassName="text-violet-600" />
      <ModuleSummaryCards columnsClassName="grid-cols-2 md:grid-cols-3" items={[
        { label: 'Órdenes', value: ordenes.length },
        { label: 'Costos reales', value: costos.length },
        { label: 'Estado', value: 'Operativo', valueClassName: 'text-emerald-600' },
      ]} />
      <ModuleTabs<typeof tab> tabs={tabs} activeTab={tab} onChange={setTab} />

      {tab === 'ordenes' && (
        <div className="space-y-4">
          <ModalForm
            title={editingOrderId ? 'Editar orden de servicio' : 'Nueva orden de servicio'}
            triggerLabel="Nueva orden"
            open={Boolean(editingOrderId)}
            onOpen={() => {
              setEditingOrderId(null);
              setOrdenForm({ codigo: '', id_version_cotizacion: '', estado: 'programada', fecha_inicio: '', fecha_fin_estimada: '', fecha_fin_real: '' });
            }}
            onClose={() => {
              setEditingOrderId(null);
              setOrdenForm({ codigo: '', id_version_cotizacion: '', estado: 'programada', fecha_inicio: '', fecha_fin_estimada: '', fecha_fin_real: '' });
            }}
          >
          <form
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            onSubmit={(event) => {
              event.preventDefault();
              createOrdenMutation.mutate({
                codigo: ordenForm.codigo,
                id_version_cotizacion: ordenForm.id_version_cotizacion,
                estado: ordenForm.estado,
                fecha_inicio: ordenForm.fecha_inicio || undefined,
                fecha_fin_estimada: ordenForm.fecha_fin_estimada || undefined,
                fecha_fin_real: ordenForm.fecha_fin_real || undefined,
              });
            }}
          >
            <h2 className="text-lg font-semibold text-slate-800">Nueva orden de servicio</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={ordenForm.codigo} onChange={(e) => setOrdenForm({ ...ordenForm, codigo: e.target.value })} placeholder="Código" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={ordenForm.id_version_cotizacion} onChange={(e) => setOrdenForm({ ...ordenForm, id_version_cotizacion: e.target.value })} placeholder="ID versión de cotización" />
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={ordenForm.estado} onChange={(e) => setOrdenForm({ ...ordenForm, estado: e.target.value })}>
              <option value="programada">Programada</option>
              <option value="en_proceso">En proceso</option>
              <option value="completada">Completada</option>
              <option value="cancelada">Cancelada</option>
            </select>
            <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={ordenForm.fecha_inicio} onChange={(e) => setOrdenForm({ ...ordenForm, fecha_inicio: e.target.value })} />
            <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={ordenForm.fecha_fin_estimada} onChange={(e) => setOrdenForm({ ...ordenForm, fecha_fin_estimada: e.target.value })} />
            <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={ordenForm.fecha_fin_real} onChange={(e) => setOrdenForm({ ...ordenForm, fecha_fin_real: e.target.value })} />
            <button type="submit" className="w-full rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700">
              Guardar orden
            </button>
          </form>
          </ModalForm>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Versión</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Inicio</th>
                  <th className="px-4 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {ordenes.map((item) => (
                  <tr key={item.id_orden_servicio} className="border-t border-slate-200">
                    <td className="px-4 py-3 font-medium text-slate-700">{item.codigo}</td>
                    <td className="px-4 py-3">{item.id_version_cotizacion}</td>
                    <td className="px-4 py-3">{item.estado}</td>
                    <td className="px-4 py-3">{item.fecha_inicio ? new Date(item.fecha_inicio).toLocaleDateString() : '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <IconButton
                          label="Editar orden"
                          onClick={() => {
                            setEditingOrderId(item.id_orden_servicio);
                            setOrdenForm({
                              codigo: item.codigo,
                              id_version_cotizacion: item.id_version_cotizacion,
                              estado: item.estado,
                              fecha_inicio: item.fecha_inicio ? new Date(item.fecha_inicio).toISOString().slice(0, 10) : '',
                              fecha_fin_estimada: item.fecha_fin_estimada ? new Date(item.fecha_fin_estimada).toISOString().slice(0, 10) : '',
                              fecha_fin_real: item.fecha_fin_real ? new Date(item.fecha_fin_real).toISOString().slice(0, 10) : '',
                            });
                          }}
                        />
                        <ConfirmAction
                          label="Eliminar orden"
                          description={`¿Eliminar la orden ${item.codigo}?`}
                          onConfirm={() => operacionApi.deleteOrdenServicio(item.id_orden_servicio).then(() => queryClient.invalidateQueries({ queryKey: ['operacion-ordenes'] }))}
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

      {tab === 'costos' && (
        <div className="space-y-4">
          <ModalForm title="Registrar costo real" triggerLabel="Registrar costo">
          <form
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            onSubmit={(event) => {
              event.preventDefault();
              createCostoMutation.mutate({
                id_orden_servicio: costoForm.id_orden_servicio,
                concepto: costoForm.concepto,
                monto: Number(costoForm.monto || 0),
                fecha: costoForm.fecha || undefined,
              });
            }}
          >
            <h2 className="text-lg font-semibold text-slate-800">Registrar costo real</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={costoForm.id_orden_servicio} onChange={(e) => setCostoForm({ ...costoForm, id_orden_servicio: e.target.value })} placeholder="ID orden servicio" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={costoForm.concepto} onChange={(e) => setCostoForm({ ...costoForm, concepto: e.target.value })} placeholder="Concepto" />
            <input type="number" step="0.01" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={costoForm.monto} onChange={(e) => setCostoForm({ ...costoForm, monto: e.target.value })} placeholder="Monto" />
            <input type="date" className="w-full rounded-lg border border-slate-300 px-3 py-2" value={costoForm.fecha} onChange={(e) => setCostoForm({ ...costoForm, fecha: e.target.value })} />
            <button type="submit" className="w-full rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700">
              Guardar costo
            </button>
          </form>
          </ModalForm>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Concepto</th>
                  <th className="px-4 py-3">Monto</th>
                  <th className="px-4 py-3">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {costos.map((item) => (
                  <tr key={item.id_costo_real} className="border-t border-slate-200">
                    <td className="px-4 py-3 font-medium text-slate-700">{item.concepto}</td>
                    <td className="px-4 py-3">{Number(item.monto).toFixed(2)}</td>
                    <td className="px-4 py-3">{new Date(item.fecha).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
