import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { inventarioApi } from '../../api/inventario.api';
import { useAuthStore } from '../../store/auth.store';
import { ConfirmAction, IconButton, ModalForm } from '../../components/ui/ModalForm';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { ModuleTabs } from '../../components/layout/ModuleTabs';
import type {
  Almacen,
  AlmacenFormValues,
  Item,
  ItemFormValues,
  Lote,
  LoteFormValues,
  Movimiento,
  MovimientoFormValues,
} from '../../types/inventario';

const emptyAlmacenForm = (): AlmacenFormValues => ({
  nombre: '',
  ubicacion: '',
});

const emptyItemForm = (): ItemFormValues => ({
  codigo: '',
  nombre: '',
  descripcion: '',
  unidad: '',
  stock_minimo: '',
});

const emptyLoteForm = (): LoteFormValues => ({
  id_item: '',
  codigo_lote: '',
  fecha_venc: '',
  cantidad: '0',
});

const emptyMovimientoForm = (): MovimientoFormValues => ({
  id_almacen: '',
  id_lote: '',
  tipo: 'entrada',
  cantidad: '',
  referencia: '',
});

const tabs = [
  { value: 'almacenes', label: 'Almacenes' },
  { value: 'items', label: 'Ítems' },
  { value: 'movimientos', label: 'Movimientos' },
] as const;

export const InventarioPage = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<'almacenes' | 'items' | 'movimientos'>('almacenes');
  const [editingAlmacenId, setEditingAlmacenId] = useState<string | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [almacenForm, setAlmacenForm] = useState<AlmacenFormValues>(emptyAlmacenForm());
  const [itemForm, setItemForm] = useState<ItemFormValues>(emptyItemForm());
  const [loteForm, setLoteForm] = useState<LoteFormValues>(emptyLoteForm());
  const [movimientoForm, setMovimientoForm] = useState<MovimientoFormValues>(emptyMovimientoForm());

  const { data: almacenes = [], isLoading: loadingAlmacenes } = useQuery({
    queryKey: ['inventario-almacenes'],
    queryFn: inventarioApi.getAlmacenes,
  });

  const { data: items = [], isLoading: loadingItems } = useQuery({
    queryKey: ['inventario-items'],
    queryFn: inventarioApi.getItems,
  });

  const { data: lotes = [], isLoading: loadingLotes } = useQuery({
    queryKey: ['inventario-lotes'],
    queryFn: inventarioApi.getLotes,
  });

  const { data: movimientos = [], isLoading: loadingMovimientos } = useQuery({
    queryKey: ['inventario-movimientos'],
    queryFn: inventarioApi.getMovimientos,
  });

  const defaultAlmacenId = useMemo(
    () => almacenes.find((almacen) => almacen.activo)?.id_almacen ?? '',
    [almacenes]
  );

  const almacenMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: string; payload: Partial<Almacen> }) =>
      id ? inventarioApi.updateAlmacen(id, payload) : inventarioApi.createAlmacen(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventario-almacenes'] });
      setAlmacenForm(emptyAlmacenForm());
      setEditingAlmacenId(null);
    },
  });

  const itemMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: string; payload: Partial<Item> }) =>
      id ? inventarioApi.updateItem(id, payload) : inventarioApi.createItem(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventario-items'] });
      queryClient.invalidateQueries({ queryKey: ['inventario-lotes'] });
      setItemForm(emptyItemForm());
      setEditingItemId(null);
    },
  });

  const loteMutation = useMutation({
    mutationFn: (payload: Partial<Lote>) => inventarioApi.createLote(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventario-lotes'] });
      setLoteForm(emptyLoteForm());
    },
  });

  const movimientoMutation = useMutation({
    mutationFn: (payload: Partial<Movimiento>) => inventarioApi.createMovimiento(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventario-movimientos'] });
      setMovimientoForm(emptyMovimientoForm());
    },
  });

  const deleteAlmacenMutation = useMutation({
    mutationFn: (id: string) => inventarioApi.deleteAlmacen(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventario-almacenes'] });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: (id: string) => inventarioApi.deleteItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventario-items'] });
    },
  });

  const handleAlmacenSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      nombre: almacenForm.nombre,
      ubicacion: almacenForm.ubicacion || undefined,
    };

    almacenMutation.mutate({
      id: editingAlmacenId ?? undefined,
      payload,
    });
  };

  const handleItemSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      codigo: itemForm.codigo,
      nombre: itemForm.nombre,
      descripcion: itemForm.descripcion || undefined,
      unidad: itemForm.unidad || undefined,
      stock_minimo: itemForm.stock_minimo ? Number(itemForm.stock_minimo) : undefined,
    };

    itemMutation.mutate({
      id: editingItemId ?? undefined,
      payload,
    });
  };

  const handleLoteSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    loteMutation.mutate({
      id_item: loteForm.id_item,
      codigo_lote: loteForm.codigo_lote || undefined,
      fecha_venc: loteForm.fecha_venc || undefined,
      cantidad: Number(loteForm.cantidad || 0),
    });
  };

  const handleMovimientoSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    movimientoMutation.mutate({
      id_almacen: movimientoForm.id_almacen || defaultAlmacenId,
      id_lote: movimientoForm.id_lote,
      tipo: movimientoForm.tipo,
      cantidad: Number(movimientoForm.cantidad || 0),
      referencia: movimientoForm.referencia || undefined,
    });
  };

  const startEditAlmacen = (almacen: Almacen) => {
    setEditingAlmacenId(almacen.id_almacen);
    setAlmacenForm({ nombre: almacen.nombre, ubicacion: almacen.ubicacion ?? '' });
  };

  const startEditItem = (item: Item) => {
    setEditingItemId(item.id_item);
    setItemForm({
      codigo: item.codigo,
      nombre: item.nombre,
      descripcion: item.descripcion ?? '',
      unidad: item.unidad ?? '',
      stock_minimo: item.stock_minimo?.toString() ?? '',
    });
  };

  return (
    <div className="p-8 space-y-8">
      <ModulePageHeader title="Inventario" accentClassName="text-emerald-600" />
      <ModuleTabs tabs={tabs} activeTab={tab} onChange={setTab} />

      {tab === 'almacenes' && (
        <div className="space-y-4">
          <ModalForm
            title={editingAlmacenId ? 'Editar almacén' : 'Nuevo almacén'}
            triggerLabel="Nuevo almacén"
            open={Boolean(editingAlmacenId)}
            onOpen={() => {
              setEditingAlmacenId(null);
              setAlmacenForm(emptyAlmacenForm());
            }}
            onClose={() => {
              setEditingAlmacenId(null);
              setAlmacenForm(emptyAlmacenForm());
            }}
          >
          <form onSubmit={handleAlmacenSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">
              {editingAlmacenId ? 'Editar almacén' : 'Nuevo almacén'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
                <input
                  value={almacenForm.nombre}
                  onChange={(e) => setAlmacenForm({ ...almacenForm, nombre: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                  placeholder="Almacén Central"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Ubicación</label>
                <input
                  value={almacenForm.ubicacion}
                  onChange={(e) => setAlmacenForm({ ...almacenForm, ubicacion: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                  placeholder="Lima - Callao"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={almacenMutation.isPending}
                  className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {almacenMutation.isPending ? 'Guardando...' : editingAlmacenId ? 'Actualizar almacén' : 'Guardar almacén'}
                </button>
                {editingAlmacenId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAlmacenId(null);
                      setAlmacenForm(emptyAlmacenForm());
                    }}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          </form>
          </ModalForm>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-800">Inventario de almacenes</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {almacenes.length}
              </span>
            </div>

            {loadingAlmacenes ? (
              <div className="text-slate-500 py-8 text-center">Cargando almacenes...</div>
            ) : almacenes.length === 0 ? (
              <div className="text-slate-400 py-8 text-center">No hay almacenes registrados.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {almacenes.map((almacen) => (
                  <div key={almacen.id_almacen} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-800">{almacen.nombre}</h3>
                        <p className="text-sm text-slate-500">{almacen.ubicacion ?? 'Sin ubicación'}</p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          almacen.activo ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {almacen.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <IconButton label="Editar almacén" onClick={() => startEditAlmacen(almacen)} />
                      <ConfirmAction
                        label="Eliminar almacén"
                        description={`¿Eliminar el almacén ${almacen.nombre}?`}
                        onConfirm={() => deleteAlmacenMutation.mutateAsync(almacen.id_almacen)}
                        pending={deleteAlmacenMutation.isPending}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'items' && (
        <div className="space-y-4">
          <ModalForm
            title={editingItemId ? 'Editar ítem' : 'Nuevo ítem'}
            triggerLabel="Nuevo ítem"
            open={Boolean(editingItemId)}
            onOpen={() => {
              setEditingItemId(null);
              setItemForm(emptyItemForm());
            }}
            onClose={() => {
              setEditingItemId(null);
              setItemForm(emptyItemForm());
            }}
          >
          <form onSubmit={handleItemSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">
              {editingItemId ? 'Editar ítem' : 'Nuevo ítem'}
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Código</label>
                  <input
                    value={itemForm.codigo}
                    onChange={(e) => setItemForm({ ...itemForm, codigo: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                    placeholder="MAT-001"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Unidad</label>
                  <input
                    value={itemForm.unidad}
                    onChange={(e) => setItemForm({ ...itemForm, unidad: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                    placeholder="kg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
                <input
                  value={itemForm.nombre}
                  onChange={(e) => setItemForm({ ...itemForm, nombre: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                  placeholder="Ácido sulfúrico"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                <textarea
                  value={itemForm.descripcion}
                  onChange={(e) => setItemForm({ ...itemForm, descripcion: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500 min-h-[90px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Stock mínimo</label>
                <input
                  type="number"
                  step="0.01"
                  value={itemForm.stock_minimo}
                  onChange={(e) => setItemForm({ ...itemForm, stock_minimo: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                  placeholder="10"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={itemMutation.isPending}
                  className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {itemMutation.isPending ? 'Guardando...' : editingItemId ? 'Actualizar ítem' : 'Guardar ítem'}
                </button>
                {editingItemId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItemId(null);
                      setItemForm(emptyItemForm());
                    }}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          </form>
          </ModalForm>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-800">Catálogo de ítems</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {items.length}
              </span>
            </div>

            {loadingItems ? (
              <div className="text-slate-500 py-8 text-center">Cargando ítems...</div>
            ) : items.length === 0 ? (
              <div className="text-slate-400 py-8 text-center">No hay ítems registrados.</div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id_item} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
                            {item.codigo}
                          </span>
                          <span className="text-xs text-slate-500">{item.unidad ?? 'Sin unidad'}</span>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-800">{item.nombre}</h3>
                        <p className="mt-1 text-sm text-slate-500">{item.descripcion ?? 'Sin descripción.'}</p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            item.activo ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {item.activo ? 'Activo' : 'Inactivo'}
                        </span>
                        <div className="flex gap-2">
                          <IconButton label="Editar ítem" onClick={() => startEditItem(item)} />
                          <ConfirmAction
                            label="Eliminar ítem"
                            description={`¿Eliminar el ítem ${item.nombre}?`}
                            onConfirm={() => deleteItemMutation.mutateAsync(item.id_item)}
                            pending={deleteItemMutation.isPending}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'movimientos' && (
        <div className="space-y-4">
          <div className="space-y-6">
            <ModalForm title="Registrar lote" triggerLabel="Registrar lote">
            <form onSubmit={handleLoteSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-800 mb-5">Registrar lote</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Ítem</label>
                  <select
                    value={loteForm.id_item}
                    onChange={(e) => setLoteForm({ ...loteForm, id_item: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                    required
                  >
                    <option value="">Seleccione...</option>
                    {items.map((item) => (
                      <option key={item.id_item} value={item.id_item}>
                        {item.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Código de lote</label>
                    <input
                      value={loteForm.codigo_lote}
                      onChange={(e) => setLoteForm({ ...loteForm, codigo_lote: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Cantidad inicial</label>
                    <input
                      type="number"
                      step="0.01"
                      value={loteForm.cantidad}
                      onChange={(e) => setLoteForm({ ...loteForm, cantidad: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Fecha de vencimiento</label>
                  <input
                    type="date"
                    value={loteForm.fecha_venc}
                    onChange={(e) => setLoteForm({ ...loteForm, fecha_venc: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loteMutation.isPending}
                  className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {loteMutation.isPending ? 'Guardando...' : 'Guardar lote'}
                </button>
              </div>
            </form>
            </ModalForm>

            <ModalForm title="Registrar movimiento" triggerLabel="Registrar movimiento">
            <form onSubmit={handleMovimientoSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-slate-800 mb-5">Registrar movimiento</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Almacén</label>
                  <select
                    value={movimientoForm.id_almacen || defaultAlmacenId}
                    onChange={(e) => setMovimientoForm({ ...movimientoForm, id_almacen: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                    required
                  >
                    <option value="">Seleccione...</option>
                    {almacenes.map((almacen) => (
                      <option key={almacen.id_almacen} value={almacen.id_almacen}>
                        {almacen.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Lote</label>
                  <select
                    value={movimientoForm.id_lote}
                    onChange={(e) => setMovimientoForm({ ...movimientoForm, id_lote: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                    required
                  >
                    <option value="">Seleccione...</option>
                    {lotes.map((lote) => (
                      <option key={lote.id_lote} value={lote.id_lote}>
                        {lote.item?.nombre ?? 'Lote'} - {lote.codigo_lote ?? lote.id_lote.slice(0, 8)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                    <select
                      value={movimientoForm.tipo}
                      onChange={(e) => setMovimientoForm({ ...movimientoForm, tipo: e.target.value as MovimientoFormValues['tipo'] })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                    >
                      <option value="entrada">Entrada</option>
                      <option value="salida">Salida</option>
                      <option value="ajuste">Ajuste</option>
                      <option value="traslado">Traslado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Cantidad</label>
                    <input
                      type="number"
                      step="0.01"
                      value={movimientoForm.cantidad}
                      onChange={(e) => setMovimientoForm({ ...movimientoForm, cantidad: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Referencia</label>
                  <input
                    value={movimientoForm.referencia}
                    onChange={(e) => setMovimientoForm({ ...movimientoForm, referencia: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                    placeholder="OC-1001"
                  />
                </div>

                <button
                  type="submit"
                  disabled={movimientoMutation.isPending || !movimientoForm.id_lote}
                  className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {movimientoMutation.isPending ? 'Guardando...' : 'Guardar movimiento'}
                </button>
              </div>
            </form>
            </ModalForm>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-800">Historial de movimientos</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {movimientos.length}
              </span>
            </div>

            {loadingMovimientos || loadingLotes ? (
              <div className="text-slate-500 py-8 text-center">Cargando movimientos...</div>
            ) : movimientos.length === 0 ? (
              <div className="text-slate-400 py-8 text-center">No hay movimientos registrados.</div>
            ) : (
              <div className="space-y-3">
                {movimientos.map((movimiento) => (
                  <div key={movimiento.id_movimiento} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                              movimiento.tipo === 'entrada'
                                ? 'bg-emerald-100 text-emerald-700'
                                : movimiento.tipo === 'salida'
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {movimiento.tipo}
                          </span>
                          <span className="text-xs text-slate-500">{movimiento.almacen?.nombre ?? 'Almacén'}</span>
                        </div>
                        <p className="text-base font-semibold text-slate-800">
                          {movimiento.lote?.item?.nombre ?? 'Lote'} · {movimiento.cantidad}
                        </p>
                        <p className="text-xs text-slate-500">{movimiento.referencia ?? 'Sin referencia'}</p>
                      </div>
                      <div className="text-right text-xs text-slate-500">
                        <div>{movimiento.admin?.correo ?? 'Admin'}</div>
                        <div>{new Date(movimiento.creado_en).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
