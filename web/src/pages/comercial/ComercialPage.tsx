import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { comercialApi } from '../../api/comercial.api';
import type { Cliente, ClienteFormValues, Servicio, ServicioFormValues } from '../../types/comercial';
import { ConfirmAction, IconButton, ModalForm } from '../../components/ui/ModalForm';
import { CotizacionesPanel } from './components/CotizacionesPanel';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { ModuleTabs } from '../../components/layout/ModuleTabs';
import apiClient from '../../api/client';

const tabs = [
  { value: 'clientes', label: 'Clientes' },
  { value: 'servicios', label: 'Servicios' },
  { value: 'cotizaciones', label: 'Solicitudes y cotizaciones' },
] as const;

const emptyClienteForm = (): ClienteFormValues => ({
  razon_social: '',
  correo: '',
  telefono: '',
  direccion: '',
  ruc: '',
});

const emptyServicioForm = (defaultTipo = ''): ServicioFormValues => ({
  id_tipo_servicio: defaultTipo,
  codigo: '',
  nombre: '',
  descripcion: '',
});

export const ComercialPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'clientes' | 'servicios' | 'cotizaciones'>('clientes');
  const [editingClienteId, setEditingClienteId] = useState<string | null>(null);
  const [editingServicioId, setEditingServicioId] = useState<string | null>(null);
  const [clienteForm, setClienteForm] = useState<ClienteFormValues>(emptyClienteForm());
  const [servicioForm, setServicioForm] = useState<ServicioFormValues>(emptyServicioForm());
  const [usuarioModal, setUsuarioModal] = useState<{ id_cliente: string; nombre: string } | null>(null);
  const [usuarioForm, setUsuarioForm] = useState({ correo: '', contrasena: '' });
  const [usuarioMsg, setUsuarioMsg]   = useState<string | null>(null);

  const { data: clientes = [], isLoading: loadingClientes } = useQuery({
    queryKey: ['comercial-clientes'],
    queryFn: comercialApi.getClientes,
  });

  const { data: tiposServicio = [], isLoading: loadingTipos } = useQuery({
    queryKey: ['comercial-tipos-servicio'],
    queryFn: comercialApi.getTiposServicio,
  });

  const { data: servicios = [], isLoading: loadingServicios } = useQuery({
    queryKey: ['comercial-servicios'],
    queryFn: comercialApi.getServicios,
  });

  const defaultTipoServicio = useMemo(
    () => tiposServicio.find((tipo) => tipo.activo)?.id_tipo_servicio ?? '',
    [tiposServicio]
  );

  const clientMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: string; payload: Partial<Cliente> }) =>
      id ? comercialApi.updateCliente(id, payload) : comercialApi.createCliente(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comercial-clientes'] });
      setClienteForm(emptyClienteForm());
      setEditingClienteId(null);
    },
  });

  const servicioMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: string; payload: Partial<Servicio> }) =>
      id ? comercialApi.updateServicio(id, payload) : comercialApi.createServicio(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comercial-servicios'] });
      queryClient.invalidateQueries({ queryKey: ['comercial-tipos-servicio'] });
      setServicioForm(emptyServicioForm(defaultTipoServicio));
      setEditingServicioId(null);
    },
  });

  const deleteClienteMutation = useMutation({
    mutationFn: (id: string) => comercialApi.deleteCliente(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comercial-clientes'] });
    },
  });

  const deleteServicioMutation = useMutation({
    mutationFn: (id: string) => comercialApi.deleteServicio(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comercial-servicios'] });
    },
  });

  const handleClienteSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      razon_social: clienteForm.razon_social,
      correo: clienteForm.correo,
      telefono: clienteForm.telefono || undefined,
      direccion: clienteForm.direccion || undefined,
      ruc: clienteForm.ruc || undefined,
    };

    clientMutation.mutate({
      id: editingClienteId ?? undefined,
      payload,
    });
  };

  const handleServicioSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      id_tipo_servicio: servicioForm.id_tipo_servicio,
      codigo: servicioForm.codigo,
      nombre: servicioForm.nombre,
      descripcion: servicioForm.descripcion || undefined,
    };

    servicioMutation.mutate({
      id: editingServicioId ?? undefined,
      payload,
    });
  };

  const startEditCliente = (cliente: Cliente) => {
    setEditingClienteId(cliente.id_cliente);
    setClienteForm({
      razon_social: cliente.razon_social,
      correo: cliente.correo,
      telefono: cliente.telefono ?? '',
      direccion: cliente.direccion ?? '',
      ruc: cliente.ruc ?? '',
    });
  };

  const startEditServicio = (servicio: Servicio) => {
    setEditingServicioId(servicio.id_servicio);
    setServicioForm({
      id_tipo_servicio: servicio.id_tipo_servicio,
      codigo: servicio.codigo,
      nombre: servicio.nombre,
      descripcion: servicio.descripcion ?? '',
    });
  };

  const handleCrearUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioModal) return;
    setUsuarioMsg(null);
    try {
      await apiClient.post(`/comercial/clientes/${usuarioModal.id_cliente}/usuario`, usuarioForm);
      setUsuarioMsg('✅ Usuario creado. El cliente ya puede acceder al portal.');
      setUsuarioForm({ correo: '', contrasena: '' });
    } catch (err: unknown) {
      const e2 = err as { response?: { data?: { message?: string } } };
      setUsuarioMsg(`❌ ${e2?.response?.data?.message ?? 'Error al crear usuario.'}`);
    }
  };

  return (
    <div className="p-8 space-y-8">
      <ModulePageHeader title="Comercial" accentClassName="text-blue-600" />
      <ModuleTabs<typeof tab> tabs={tabs} activeTab={tab} onChange={setTab} />

      {/* Modal crear usuario portal */}
      {usuarioModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-1">Crear acceso al portal</h3>
            <p className="text-sm text-slate-500 mb-4">{usuarioModal.nombre}</p>
            {usuarioMsg && (
              <div className={`mb-4 p-3 rounded-lg text-sm ${usuarioMsg.startsWith('✅') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                {usuarioMsg}
              </div>
            )}
            <form onSubmit={handleCrearUsuario} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Correo de acceso</label>
                <input
                  type="email"
                  required
                  value={usuarioForm.correo}
                  onChange={(e) => setUsuarioForm({ ...usuarioForm, correo: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  placeholder="contacto@empresa.com"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Contraseña inicial</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={usuarioForm.contrasena}
                  onChange={(e) => setUsuarioForm({ ...usuarioForm, contrasena: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                  Crear usuario
                </button>
                <button type="button" onClick={() => { setUsuarioModal(null); setUsuarioMsg(null); setUsuarioForm({ correo: '', contrasena: '' }); }}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
                  Cerrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tab === 'clientes' && (
        <div className="space-y-4">
          <ModalForm
            title={editingClienteId ? 'Editar cliente' : 'Nuevo cliente'}
            triggerLabel="Nuevo cliente"
            open={Boolean(editingClienteId)}
            onOpen={() => {
              setEditingClienteId(null);
              setClienteForm(emptyClienteForm());
            }}
            onClose={() => {
              setEditingClienteId(null);
              setClienteForm(emptyClienteForm());
            }}
          >
          <form onSubmit={handleClienteSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">
              {editingClienteId ? 'Editar cliente' : 'Nuevo cliente'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Razón social</label>
                <input
                  value={clienteForm.razon_social}
                  onChange={(e) => setClienteForm({ ...clienteForm, razon_social: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500"
                  placeholder="Laboratorio Ambiental del Sur"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Correo</label>
                <input
                  type="email"
                  value={clienteForm.correo}
                  onChange={(e) => setClienteForm({ ...clienteForm, correo: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500"
                  placeholder="contacto@cliente.com"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Teléfono</label>
                  <input
                    value={clienteForm.telefono}
                    onChange={(e) => setClienteForm({ ...clienteForm, telefono: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">RUC</label>
                  <input
                    value={clienteForm.ruc}
                    onChange={(e) => setClienteForm({ ...clienteForm, ruc: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Dirección</label>
                <textarea
                  value={clienteForm.direccion}
                  onChange={(e) => setClienteForm({ ...clienteForm, direccion: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500 min-h-[90px]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={clientMutation.isPending}
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {clientMutation.isPending ? 'Guardando...' : editingClienteId ? 'Actualizar cliente' : 'Guardar cliente'}
                </button>
                {editingClienteId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingClienteId(null);
                      setClienteForm(emptyClienteForm());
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
              <h2 className="text-xl font-semibold text-slate-800">Clientes registrados</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {clientes.length}
              </span>
            </div>

            {loadingClientes ? (
              <div className="text-slate-500 py-8 text-center">Cargando clientes...</div>
            ) : clientes.length === 0 ? (
              <div className="text-slate-400 py-8 text-center">No hay clientes registrados.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-3 pr-4">Cliente</th>
                      <th className="py-3 pr-4">Correo</th>
                      <th className="py-3 pr-4">RUC</th>
                      <th className="py-3 pr-4">Estado</th>
                      <th className="py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientes.map((cliente) => (
                      <tr key={cliente.id_cliente} className="border-b border-slate-100 align-top">
                        <td className="py-3 pr-4">
                          <div className="font-medium text-slate-800">{cliente.razon_social}</div>
                          <div className="text-xs text-slate-500">{cliente.telefono ?? 'Sin teléfono'}</div>
                        </td>
                        <td className="py-3 pr-4 text-slate-600">{cliente.correo}</td>
                        <td className="py-3 pr-4 text-slate-600">{cliente.ruc ?? '—'}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2 py-1 text-xs font-medium ${
                              cliente.activo ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {cliente.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              title="Crear acceso portal"
                              onClick={() => { setUsuarioModal({ id_cliente: cliente.id_cliente, nombre: cliente.razon_social }); setUsuarioMsg(null); }}
                              className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                            >
                              🔑 Portal
                            </button>
                            <IconButton label="Editar cliente" onClick={() => startEditCliente(cliente)} />
                            <ConfirmAction
                              label="Eliminar cliente"
                              description={`¿Eliminar a ${cliente.razon_social}? Esta acción puede fallar si el cliente ya tiene operaciones asociadas.`}
                              onConfirm={() => deleteClienteMutation.mutateAsync(cliente.id_cliente)}
                              pending={deleteClienteMutation.isPending}
                            />
                          </div>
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

      {tab === 'servicios' && (
        <div className="space-y-4">

          {/* Nuevo tipo de servicio */}
          <ModalForm title="Nuevo tipo de servicio" triggerLabel="+ Tipo de servicio">
            <form
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const nombre = (form.elements.namedItem('nombre_tipo') as HTMLInputElement).value.trim();
                const descripcion = (form.elements.namedItem('desc_tipo') as HTMLTextAreaElement).value.trim();
                if (!nombre) return;
                comercialApi.createTipoServicio({ nombre, descripcion: descripcion || undefined })
                  .then(() => {
                    queryClient.invalidateQueries({ queryKey: ['comercial-tipos-servicio'] });
                    form.reset();
                  })
                  .catch(() => {});
              }}
            >
              <h2 className="text-xl font-semibold text-slate-800 mb-5">Nuevo tipo de servicio</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nombre *</label>
                  <input
                    name="nombre_tipo"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500"
                    placeholder="Ej: Análisis Microbiológico"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                  <textarea
                    name="desc_tipo"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500 min-h-[80px]"
                    placeholder="Descripción del tipo de servicio..."
                  />
                </div>
                <button type="submit" className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                  Guardar tipo
                </button>
              </div>
            </form>
          </ModalForm>

          {/* Tipos existentes */}
          {tiposServicio.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-600 mb-3">Tipos de servicio registrados</h3>
              <div className="flex flex-wrap gap-2">
                {tiposServicio.map((tipo) => (
                  <span key={tipo.id_tipo_servicio} className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-medium text-blue-700">
                    {tipo.nombre}
                  </span>
                ))}
              </div>
            </div>
          )}

          <ModalForm
            title={editingServicioId ? 'Editar servicio' : 'Nuevo servicio'}
            triggerLabel="Nuevo servicio"
            open={Boolean(editingServicioId)}
            onOpen={() => {
              setEditingServicioId(null);
              setServicioForm(emptyServicioForm(defaultTipoServicio));
            }}
            onClose={() => {
              setEditingServicioId(null);
              setServicioForm(emptyServicioForm(defaultTipoServicio));
            }}
          >
          <form onSubmit={handleServicioSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800 mb-5">
              {editingServicioId ? 'Editar servicio' : 'Nuevo servicio'}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de servicio</label>
                <select
                  value={servicioForm.id_tipo_servicio || defaultTipoServicio}
                  onChange={(e) => setServicioForm({ ...servicioForm, id_tipo_servicio: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500"
                  required
                >
                  <option value="">Seleccione...</option>
                  {tiposServicio.map((tipo) => (
                    <option key={tipo.id_tipo_servicio} value={tipo.id_tipo_servicio}>
                      {tipo.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Código</label>
                  <input
                    value={servicioForm.codigo}
                    onChange={(e) => setServicioForm({ ...servicioForm, codigo: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500"
                    placeholder="T-001"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
                  <input
                    value={servicioForm.nombre}
                    onChange={(e) => setServicioForm({ ...servicioForm, nombre: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500"
                    placeholder="Análisis físico-químico"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                <textarea
                  value={servicioForm.descripcion}
                  onChange={(e) => setServicioForm({ ...servicioForm, descripcion: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-blue-500 min-h-[90px]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={servicioMutation.isPending || tiposServicio.length === 0}
                  className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {servicioMutation.isPending ? 'Guardando...' : editingServicioId ? 'Actualizar servicio' : 'Guardar servicio'}
                </button>
                {editingServicioId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingServicioId(null);
                      setServicioForm(emptyServicioForm(defaultTipoServicio));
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
              <h2 className="text-xl font-semibold text-slate-800">Catálogo de servicios</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {servicios.length}
              </span>
            </div>

            {loadingServicios || loadingTipos ? (
              <div className="text-slate-500 py-8 text-center">Cargando servicios...</div>
            ) : servicios.length === 0 ? (
              <div className="text-slate-400 py-8 text-center">No hay servicios registrados.</div>
            ) : (
              <div className="space-y-3">
                {servicios.map((servicio) => (
                  <div key={servicio.id_servicio} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-blue-700">
                            {servicio.codigo}
                          </span>
                          <span className="text-xs text-slate-500">{servicio.tipo_servicio?.nombre ?? 'Sin tipo'}</span>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-800">{servicio.nombre}</h3>
                        <p className="mt-1 text-sm text-slate-500">{servicio.descripcion ?? 'Sin descripción.'}</p>
                        <p className="mt-2 text-sm font-medium text-slate-700">
                          Último precio histórico:{' '}
                          {servicio.precio_historico_unit == null
                            ? <span className="text-amber-700">Sin cotización histórica</span>
                            : `S/ ${Number(servicio.precio_historico_unit).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        </p>
                        {servicio.cotizacion_historica && (
                          <p className="text-xs text-slate-500">
                            Fuente: {servicio.cotizacion_historica}
                            {servicio.fecha_precio_historico
                              ? ` · ${new Date(servicio.fecha_precio_historico).toLocaleDateString('es-PE')}`
                              : ''}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            servicio.activo ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {servicio.activo ? 'Activo' : 'Inactivo'}
                        </span>
                        <div className="flex gap-2">
                          <IconButton label="Editar servicio" onClick={() => startEditServicio(servicio)} />
                          <ConfirmAction
                            label="Eliminar servicio"
                            description={`¿Eliminar el servicio ${servicio.nombre}?`}
                            onConfirm={() => deleteServicioMutation.mutateAsync(servicio.id_servicio)}
                            pending={deleteServicioMutation.isPending}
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

      {tab === 'cotizaciones' && <CotizacionesPanel />}
    </div>
  );
};
