import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { comprasApi } from '../../api/compras.api';
import { inventarioApi } from '../../api/inventario.api';
import { useAuthStore } from '../../store/auth.store';
import { ConfirmAction, IconButton, ModalForm } from '../../components/ui/ModalForm';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { ModuleTabs } from '../../components/layout/ModuleTabs';
import type {
  OrdenCompra,
  OrdenCompraFormValues,
  OrdenCompraInput,
  Proveedor,
  ProveedorFormValues,
  RecepcionFormValues,
  RecepcionInput,
  Requerimiento,
  RequerimientoFormValues,
  RequerimientoInput,
} from '../../types/compras';

const emptyProveedorForm = (): ProveedorFormValues => ({
  razon_social: '',
  correo: '',
  telefono: '',
  ruc: '',
});

const emptyRequerimientoForm = (): RequerimientoFormValues => ({
  codigo: '',
  id_admin_solicitante: '',
  descripcion: '',
  detalles: [{ id_item: '', cantidad_solicitada: '', unidad: '' }],
});

const emptyOrdenCompraForm = (): OrdenCompraFormValues => ({
  codigo: '',
  id_proveedor: '',
  id_requerimiento: '',
  fecha_entrega_est: '',
  detalles: [{ id_item: '', cantidad: '', precio_unit: '' }],
});

const emptyRecepcionForm = (): RecepcionFormValues => ({
  id_orden_compra: '',
  id_almacen: '',
  observaciones: '',
  detalles: [{ id_orden_compra_detalle: '', cantidad_recibida: '' }],
});

const tabs = [
  { value: 'proveedores', label: 'Proveedores' },
  { value: 'requerimientos', label: 'Requerimientos' },
  { value: 'ordenes', label: 'Órdenes' },
  { value: 'recepciones', label: 'Recepciones' },
] as const;

export const ComprasPage = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const adminId = user?.tipo === 'admin' ? user.id_admin : '';
  const [tab, setTab] = useState<'proveedores' | 'requerimientos' | 'ordenes' | 'recepciones'>('proveedores');
  const [editingProveedorId, setEditingProveedorId] = useState<string | null>(null);
  const [editingRequerimientoId, setEditingRequerimientoId] = useState<string | null>(null);
  const [editingOrdenCompraId, setEditingOrdenCompraId] = useState<string | null>(null);
  const [proveedorForm, setProveedorForm] = useState<ProveedorFormValues>(emptyProveedorForm());
  const [requerimientoForm, setRequerimientoForm] = useState<RequerimientoFormValues>(emptyRequerimientoForm());
  const [ordenCompraForm, setOrdenCompraForm] = useState<OrdenCompraFormValues>(emptyOrdenCompraForm());
  const [recepcionForm, setRecepcionForm] = useState<RecepcionFormValues>(emptyRecepcionForm());

  const { data: proveedores = [], isLoading: loadingProveedores } = useQuery({
    queryKey: ['compras-proveedores'],
    queryFn: comprasApi.getProveedores,
  });

  const { data: requerimientos = [], isLoading: loadingRequerimientos } = useQuery({
    queryKey: ['compras-requerimientos'],
    queryFn: comprasApi.getRequerimientos,
  });

  const { data: ordenesCompra = [], isLoading: loadingOrdenes } = useQuery({
    queryKey: ['compras-ordenes-compra'],
    queryFn: comprasApi.getOrdenesCompra,
  });

  const { data: recepciones = [], isLoading: loadingRecepciones } = useQuery({
    queryKey: ['compras-recepciones'],
    queryFn: comprasApi.getRecepciones,
  });

  const { data: items = [] } = useQuery({
    queryKey: ['inventario-items'],
    queryFn: inventarioApi.getItems,
  });

  const { data: almacenes = [] } = useQuery({
    queryKey: ['inventario-almacenes'],
    queryFn: inventarioApi.getAlmacenes,
  });

  const defaultAlmacenId = useMemo(
    () => almacenes.find((almacen) => almacen.activo)?.id_almacen ?? '',
    [almacenes]
  );

  const proveedorMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: string; payload: Partial<Proveedor> }) =>
      id ? comprasApi.updateProveedor(id, payload) : comprasApi.createProveedor(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compras-proveedores'] });
      setProveedorForm(emptyProveedorForm());
      setEditingProveedorId(null);
    },
  });

  const requerimientoMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: string; payload: RequerimientoInput }) =>
      id ? comprasApi.updateRequerimiento(id, payload) : comprasApi.createRequerimiento(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compras-requerimientos'] });
      setRequerimientoForm(emptyRequerimientoForm());
      setEditingRequerimientoId(null);
    },
  });

  const ordenCompraMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: string; payload: OrdenCompraInput }) =>
      id ? comprasApi.updateOrdenCompra(id, payload) : comprasApi.createOrdenCompra(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compras-ordenes-compra'] });
      setOrdenCompraForm(emptyOrdenCompraForm());
      setEditingOrdenCompraId(null);
    },
  });

  const recepcionMutation = useMutation({
    mutationFn: (payload: RecepcionInput) => comprasApi.createRecepcion(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compras-recepciones'] });
      setRecepcionForm(emptyRecepcionForm());
    },
  });

  const deleteProveedorMutation = useMutation({
    mutationFn: (id: string) => comprasApi.deleteProveedor(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['compras-proveedores'] }),
  });

  const deleteRequerimientoMutation = useMutation({
    mutationFn: (id: string) => comprasApi.deleteRequerimiento(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['compras-requerimientos'] }),
  });

  const deleteOrdenCompraMutation = useMutation({
    mutationFn: (id: string) => comprasApi.deleteOrdenCompra(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['compras-ordenes-compra'] }),
  });

  const handleProveedorSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    proveedorMutation.mutate({
      id: editingProveedorId ?? undefined,
      payload: {
        razon_social: proveedorForm.razon_social,
        correo: proveedorForm.correo || undefined,
        telefono: proveedorForm.telefono || undefined,
        ruc: proveedorForm.ruc || undefined,
      },
    });
  };

  const handleRequerimientoSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      codigo: requerimientoForm.codigo,
      id_admin_solicitante: adminId || requerimientoForm.id_admin_solicitante,
      descripcion: requerimientoForm.descripcion || undefined,
      detalles: requerimientoForm.detalles
        .filter((detalle) => detalle.id_item)
        .map((detalle) => ({
          id_item: detalle.id_item,
          cantidad_solicitada: Number(detalle.cantidad_solicitada || 0),
          unidad: detalle.unidad || undefined,
        })),
    };

    requerimientoMutation.mutate({
      id: editingRequerimientoId ?? undefined,
      payload,
    });
  };

  const handleOrdenCompraSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      codigo: ordenCompraForm.codigo,
      id_proveedor: ordenCompraForm.id_proveedor,
      id_requerimiento: ordenCompraForm.id_requerimiento || undefined,
      fecha_entrega_est: ordenCompraForm.fecha_entrega_est || undefined,
      detalles: ordenCompraForm.detalles
        .filter((detalle) => detalle.id_item)
        .map((detalle) => ({
          id_item: detalle.id_item,
          cantidad: Number(detalle.cantidad || 0),
          precio_unit: detalle.precio_unit ? Number(detalle.precio_unit) : undefined,
        })),
    };

    ordenCompraMutation.mutate({
      id: editingOrdenCompraId ?? undefined,
      payload,
    });
  };

  const handleRecepcionSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    recepcionMutation.mutate({
      id_orden_compra: recepcionForm.id_orden_compra,
      id_almacen: recepcionForm.id_almacen || defaultAlmacenId,
      observaciones: recepcionForm.observaciones || undefined,
      detalles: recepcionForm.detalles
        .filter((detalle) => detalle.id_orden_compra_detalle)
        .map((detalle) => ({
          id_orden_compra_detalle: detalle.id_orden_compra_detalle,
          cantidad_recibida: Number(detalle.cantidad_recibida || 0),
        })),
    });
  };

  const addRequerimientoLine = () =>
    setRequerimientoForm((prev) => ({
      ...prev,
      detalles: [...prev.detalles, { id_item: '', cantidad_solicitada: '', unidad: '' }],
    }));

  const addOrdenCompraLine = () =>
    setOrdenCompraForm((prev) => ({
      ...prev,
      detalles: [...prev.detalles, { id_item: '', cantidad: '', precio_unit: '' }],
    }));

  const addRecepcionLine = () =>
    setRecepcionForm((prev) => ({
      ...prev,
      detalles: [...prev.detalles, { id_orden_compra_detalle: '', cantidad_recibida: '' }],
    }));

  const startEditProveedor = (proveedor: Proveedor) => {
    setEditingProveedorId(proveedor.id_proveedor);
    setProveedorForm({
      razon_social: proveedor.razon_social,
      correo: proveedor.correo ?? '',
      telefono: proveedor.telefono ?? '',
      ruc: proveedor.ruc ?? '',
    });
  };

  const startEditRequerimiento = (requerimiento: Requerimiento) => {
    setEditingRequerimientoId(requerimiento.id_requerimiento);
    setRequerimientoForm({
      codigo: requerimiento.codigo,
      id_admin_solicitante: requerimiento.id_admin_solicitante,
      descripcion: requerimiento.descripcion ?? '',
      detalles: (requerimiento.detalles ?? []).map((detalle) => ({
        id_item: detalle.id_item,
        cantidad_solicitada: String(detalle.cantidad_solicitada ?? ''),
        unidad: detalle.unidad ?? '',
      })),
    });
  };

  const startEditOrdenCompra = (orden: OrdenCompra) => {
    setEditingOrdenCompraId(orden.id_orden_compra);
    setOrdenCompraForm({
      codigo: orden.codigo,
      id_proveedor: orden.id_proveedor,
      id_requerimiento: orden.id_requerimiento ?? '',
      fecha_entrega_est: orden.fecha_entrega_est ? new Date(orden.fecha_entrega_est).toISOString().slice(0, 10) : '',
      detalles: (orden.detalles ?? []).map((detalle) => ({
        id_item: detalle.id_item,
        cantidad: String(detalle.cantidad ?? ''),
        precio_unit: detalle.precio_unit ? String(detalle.precio_unit) : '',
      })),
    });
  };

  const inputClass = 'w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-amber-500';

  return (
    <div className="p-8 space-y-8">
      <ModulePageHeader title="Compras" accentClassName="text-amber-600" />
      <ModuleTabs<typeof tab> tabs={tabs} activeTab={tab} onChange={setTab} />

      {tab === 'proveedores' && (
        <div className="space-y-4">
          <ModalForm
            title={editingProveedorId ? 'Editar proveedor' : 'Nuevo proveedor'}
            triggerLabel="Nuevo proveedor"
            open={Boolean(editingProveedorId)}
            onOpen={() => {
              setEditingProveedorId(null);
              setProveedorForm(emptyProveedorForm());
            }}
            onClose={() => {
              setEditingProveedorId(null);
              setProveedorForm(emptyProveedorForm());
            }}
          >
          <form onSubmit={handleProveedorSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">
              {editingProveedorId ? 'Editar proveedor' : 'Nuevo proveedor'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Razón social</label>
                <input
                  value={proveedorForm.razon_social}
                  onChange={(e) => setProveedorForm({ ...proveedorForm, razon_social: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Correo</label>
                <input
                  type="email"
                  value={proveedorForm.correo}
                  onChange={(e) => setProveedorForm({ ...proveedorForm, correo: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Teléfono</label>
                  <input
                    value={proveedorForm.telefono}
                    onChange={(e) => setProveedorForm({ ...proveedorForm, telefono: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">RUC</label>
                  <input
                    value={proveedorForm.ruc}
                    onChange={(e) => setProveedorForm({ ...proveedorForm, ruc: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <button type="submit" className="w-full rounded-xl bg-amber-600 text-white px-4 py-2.5 font-medium hover:bg-amber-700">
                {editingProveedorId ? 'Guardar cambios' : 'Crear proveedor'}
              </button>
            </div>
          </form>
          </ModalForm>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">Listado de proveedores</h2>
            {loadingProveedores ? (
              <div className="text-slate-500">Cargando...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-left text-slate-600">
                      <th className="px-3 py-2">Razón social</th>
                      <th className="px-3 py-2">Correo</th>
                      <th className="px-3 py-2">RUC</th>
                      <th className="px-3 py-2">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {proveedores.map((proveedor) => (
                      <tr key={proveedor.id_proveedor} className="border-t border-slate-200">
                        <td className="px-3 py-2">{proveedor.razon_social}</td>
                        <td className="px-3 py-2">{proveedor.correo ?? '-'}</td>
                        <td className="px-3 py-2">{proveedor.ruc ?? '-'}</td>
                        <td className="px-3 py-2 space-x-2">
                          <IconButton label="Editar proveedor" onClick={() => startEditProveedor(proveedor)} />
                          <ConfirmAction
                            label="Inactivar proveedor"
                            description={`¿Inactivar a ${proveedor.razon_social}?`}
                            onConfirm={() => deleteProveedorMutation.mutateAsync(proveedor.id_proveedor)}
                            pending={deleteProveedorMutation.isPending}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'requerimientos' && (
        <div className="space-y-4">
          <ModalForm
            title={editingRequerimientoId ? 'Editar requerimiento' : 'Nuevo requerimiento'}
            triggerLabel="Nuevo requerimiento"
            open={Boolean(editingRequerimientoId)}
            onOpen={() => {
              setEditingRequerimientoId(null);
              setRequerimientoForm(emptyRequerimientoForm());
            }}
            onClose={() => {
              setEditingRequerimientoId(null);
              setRequerimientoForm(emptyRequerimientoForm());
            }}
          >
          <form onSubmit={handleRequerimientoSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">
              {editingRequerimientoId ? 'Editar requerimiento' : 'Nuevo requerimiento'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Código</label>
                <input
                  value={requerimientoForm.codigo}
                  onChange={(e) => setRequerimientoForm({ ...requerimientoForm, codigo: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                <textarea
                  value={requerimientoForm.descripcion}
                  onChange={(e) => setRequerimientoForm({ ...requerimientoForm, descripcion: e.target.value })}
                  className={`${inputClass} min-h-[84px]`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Solicitante</label>
                <input
                  value={adminId || requerimientoForm.id_admin_solicitante}
                  className={`${inputClass} bg-slate-100`}
                  readOnly
                />
              </div>

              <div className="space-y-3">
                {requerimientoForm.detalles.map((detalle, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr] gap-2">
                    <select
                      value={detalle.id_item}
                      onChange={(e) => {
                        const next = [...requerimientoForm.detalles];
                        next[index].id_item = e.target.value;
                        setRequerimientoForm({ ...requerimientoForm, detalles: next });
                      }}
                      className={inputClass}
                    >
                      <option value="">Seleccione ítem</option>
                      {items.map((item) => (
                        <option key={item.id_item} value={item.id_item}>{item.codigo} - {item.nombre}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={detalle.cantidad_solicitada}
                      onChange={(e) => {
                        const next = [...requerimientoForm.detalles];
                        next[index].cantidad_solicitada = e.target.value;
                        setRequerimientoForm({ ...requerimientoForm, detalles: next });
                      }}
                      className={inputClass}
                      placeholder="Cantidad"
                    />
                    <input
                      value={detalle.unidad}
                      onChange={(e) => {
                        const next = [...requerimientoForm.detalles];
                        next[index].unidad = e.target.value;
                        setRequerimientoForm({ ...requerimientoForm, detalles: next });
                      }}
                      className={inputClass}
                      placeholder="Unidad"
                    />
                  </div>
                ))}
                <button type="button" onClick={addRequerimientoLine} className="text-sm text-amber-600 font-medium">+ Agregar línea</button>
              </div>

              <button type="submit" className="w-full rounded-xl bg-amber-600 text-white px-4 py-2.5 font-medium hover:bg-amber-700">
                {editingRequerimientoId ? 'Guardar cambios' : 'Crear requerimiento'}
              </button>
            </div>
          </form>
          </ModalForm>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">Requerimientos</h2>
            {loadingRequerimientos ? (
              <div className="text-slate-500">Cargando...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-left text-slate-600">
                      <th className="px-3 py-2">Código</th>
                      <th className="px-3 py-2">Estado</th>
                      <th className="px-3 py-2">Detalles</th>
                      <th className="px-3 py-2">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requerimientos.map((requerimiento) => (
                      <tr key={requerimiento.id_requerimiento} className="border-t border-slate-200">
                        <td className="px-3 py-2">{requerimiento.codigo}</td>
                        <td className="px-3 py-2">{requerimiento.estado}</td>
                        <td className="px-3 py-2">{requerimiento.detalles?.length ?? 0} líneas</td>
                        <td className="px-3 py-2 space-x-2">
                          <IconButton label="Editar requerimiento" onClick={() => startEditRequerimiento(requerimiento)} />
                          <ConfirmAction
                            label="Cancelar requerimiento"
                            description={`¿Cancelar el requerimiento ${requerimiento.codigo}?`}
                            onConfirm={() => deleteRequerimientoMutation.mutateAsync(requerimiento.id_requerimiento)}
                            pending={deleteRequerimientoMutation.isPending}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'ordenes' && (
        <div className="space-y-4">
          <ModalForm
            title={editingOrdenCompraId ? 'Editar orden de compra' : 'Nueva orden de compra'}
            triggerLabel="Nueva orden de compra"
            open={Boolean(editingOrdenCompraId)}
            onOpen={() => {
              setEditingOrdenCompraId(null);
              setOrdenCompraForm(emptyOrdenCompraForm());
            }}
            onClose={() => {
              setEditingOrdenCompraId(null);
              setOrdenCompraForm(emptyOrdenCompraForm());
            }}
          >
          <form onSubmit={handleOrdenCompraSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">
              {editingOrdenCompraId ? 'Editar orden de compra' : 'Nueva orden de compra'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Código</label>
                <input
                  value={ordenCompraForm.codigo}
                  onChange={(e) => setOrdenCompraForm({ ...ordenCompraForm, codigo: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Proveedor</label>
                  <select
                    value={ordenCompraForm.id_proveedor}
                    onChange={(e) => setOrdenCompraForm({ ...ordenCompraForm, id_proveedor: e.target.value })}
                    className={inputClass}
                    required
                  >
                    <option value="">Seleccione</option>
                    {proveedores.map((proveedor) => (
                      <option key={proveedor.id_proveedor} value={proveedor.id_proveedor}>{proveedor.razon_social}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Requerimiento</label>
                  <select
                    value={ordenCompraForm.id_requerimiento}
                    onChange={(e) => setOrdenCompraForm({ ...ordenCompraForm, id_requerimiento: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">Sin requerimiento</option>
                    {requerimientos.map((requerimiento) => (
                      <option key={requerimiento.id_requerimiento} value={requerimiento.id_requerimiento}>{requerimiento.codigo}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Fecha entrega estimada</label>
                <input
                  type="date"
                  value={ordenCompraForm.fecha_entrega_est}
                  onChange={(e) => setOrdenCompraForm({ ...ordenCompraForm, fecha_entrega_est: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-3">
                {ordenCompraForm.detalles.map((detalle, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr] gap-2">
                    <select
                      value={detalle.id_item}
                      onChange={(e) => {
                        const next = [...ordenCompraForm.detalles];
                        next[index].id_item = e.target.value;
                        setOrdenCompraForm({ ...ordenCompraForm, detalles: next });
                      }}
                      className={inputClass}
                    >
                      <option value="">Seleccione ítem</option>
                      {items.map((item) => (
                        <option key={item.id_item} value={item.id_item}>{item.codigo} - {item.nombre}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={detalle.cantidad}
                      onChange={(e) => {
                        const next = [...ordenCompraForm.detalles];
                        next[index].cantidad = e.target.value;
                        setOrdenCompraForm({ ...ordenCompraForm, detalles: next });
                      }}
                      className={inputClass}
                      placeholder="Cantidad"
                    />
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={detalle.precio_unit}
                      onChange={(e) => {
                        const next = [...ordenCompraForm.detalles];
                        next[index].precio_unit = e.target.value;
                        setOrdenCompraForm({ ...ordenCompraForm, detalles: next });
                      }}
                      className={inputClass}
                      placeholder="P.U."
                    />
                  </div>
                ))}
                <button type="button" onClick={addOrdenCompraLine} className="text-sm text-amber-600 font-medium">+ Agregar línea</button>
              </div>

              <button type="submit" className="w-full rounded-xl bg-amber-600 text-white px-4 py-2.5 font-medium hover:bg-amber-700">
                {editingOrdenCompraId ? 'Guardar cambios' : 'Crear orden'}
              </button>
            </div>
          </form>
          </ModalForm>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">Órdenes de compra</h2>
            {loadingOrdenes ? (
              <div className="text-slate-500">Cargando...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-left text-slate-600">
                      <th className="px-3 py-2">Código</th>
                      <th className="px-3 py-2">Proveedor</th>
                      <th className="px-3 py-2">Estado</th>
                      <th className="px-3 py-2">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordenesCompra.map((orden) => (
                      <tr key={orden.id_orden_compra} className="border-t border-slate-200">
                        <td className="px-3 py-2">{orden.codigo}</td>
                        <td className="px-3 py-2">{orden.proveedor?.razon_social ?? '-'}</td>
                        <td className="px-3 py-2">{orden.estado}</td>
                        <td className="px-3 py-2 space-x-2">
                          <IconButton label="Editar orden de compra" onClick={() => startEditOrdenCompra(orden)} />
                          <ConfirmAction
                            label="Cancelar orden de compra"
                            description={`¿Cancelar la orden ${orden.codigo}?`}
                            onConfirm={() => deleteOrdenCompraMutation.mutateAsync(orden.id_orden_compra)}
                            pending={deleteOrdenCompraMutation.isPending}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'recepciones' && (
        <div className="space-y-4">
          <ModalForm title="Registrar recepción" triggerLabel="Registrar recepción">
          <form onSubmit={handleRecepcionSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">Nueva recepción</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Orden de compra</label>
                <select
                  value={recepcionForm.id_orden_compra}
                  onChange={(e) => setRecepcionForm({ ...recepcionForm, id_orden_compra: e.target.value })}
                  className={inputClass}
                  required
                >
                  <option value="">Seleccione</option>
                  {ordenesCompra.map((orden) => (
                    <option key={orden.id_orden_compra} value={orden.id_orden_compra}>{orden.codigo}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Almacén</label>
                <select
                  value={recepcionForm.id_almacen || defaultAlmacenId}
                  onChange={(e) => setRecepcionForm({ ...recepcionForm, id_almacen: e.target.value })}
                  className={inputClass}
                >
                  <option value="">Seleccione</option>
                  {almacenes.map((almacen) => (
                    <option key={almacen.id_almacen} value={almacen.id_almacen}>{almacen.nombre}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Observaciones</label>
                <textarea
                  value={recepcionForm.observaciones}
                  onChange={(e) => setRecepcionForm({ ...recepcionForm, observaciones: e.target.value })}
                  className={`${inputClass} min-h-[84px]`}
                />
              </div>

              <div className="space-y-3">
                {recepcionForm.detalles.map((detalle, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-2">
                    <select
                      value={detalle.id_orden_compra_detalle}
                      onChange={(e) => {
                        const next = [...recepcionForm.detalles];
                        next[index].id_orden_compra_detalle = e.target.value;
                        setRecepcionForm({ ...recepcionForm, detalles: next });
                      }}
                      className={inputClass}
                    >
                      <option value="">Seleccione detalle</option>
                      {(ordenesCompra.find((orden) => orden.id_orden_compra === recepcionForm.id_orden_compra)?.detalles ?? []).map((detalleCompra) => (
                        <option key={detalleCompra.id_orden_compra_detalle} value={detalleCompra.id_orden_compra_detalle}>
                          {detalleCompra.item?.nombre ?? detalleCompra.id_item} ({detalleCompra.cantidad})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={detalle.cantidad_recibida}
                      onChange={(e) => {
                        const next = [...recepcionForm.detalles];
                        next[index].cantidad_recibida = e.target.value;
                        setRecepcionForm({ ...recepcionForm, detalles: next });
                      }}
                      className={inputClass}
                      placeholder="Cant. recibida"
                    />
                  </div>
                ))}
                <button type="button" onClick={addRecepcionLine} className="text-sm text-amber-600 font-medium">+ Agregar línea</button>
              </div>

              <button type="submit" className="w-full rounded-xl bg-amber-600 text-white px-4 py-2.5 font-medium hover:bg-amber-700">
                Registrar recepción
              </button>
            </div>
          </form>
          </ModalForm>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">Recepciones registradas</h2>
            {loadingRecepciones ? (
              <div className="text-slate-500">Cargando...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-left text-slate-600">
                      <th className="px-3 py-2">Orden</th>
                      <th className="px-3 py-2">Fecha</th>
                      <th className="px-3 py-2">Observaciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recepciones.map((recepcion) => (
                      <tr key={recepcion.id_recepcion} className="border-t border-slate-200">
                        <td className="px-3 py-2">{recepcion.orden_compra?.codigo ?? recepcion.id_orden_compra}</td>
                        <td className="px-3 py-2">{new Date(recepcion.fecha_recepcion).toLocaleDateString()}</td>
                        <td className="px-3 py-2">{recepcion.observaciones ?? '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
