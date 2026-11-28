import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { auditoriaApi } from '../../api/auditoria.api';
import { ModalForm } from '../../components/ui/ModalForm';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { ModuleSummaryCards } from '../../components/layout/ModuleSummaryCards';
import { AuditoriaEventTable } from './components/AuditoriaEventTable';

export const AuditoriaPage = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ id_registro: '', id_admin: '', tabla: '', accion: 'crear', ip: '' });

  const { data: eventos = [] } = useQuery({ queryKey: ['auditoria-eventos'], queryFn: auditoriaApi.getEventos });

  const createEventoMutation = useMutation({
    mutationFn: auditoriaApi.createEvento,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auditoria-eventos'] });
      setForm({ id_registro: '', id_admin: '', tabla: '', accion: 'crear', ip: '' });
    },
  });

  return (
    <div className="p-8 space-y-8">
      <ModulePageHeader title="Auditoría" accentClassName="text-amber-600" />

      <ModuleSummaryCards
        columnsClassName="grid-cols-2 md:grid-cols-3"
        items={[
          { label: 'Eventos', value: eventos.length },
          { label: 'Última acción', value: eventos[0]?.accion ?? 'Sin registros' },
          { label: 'Estado', value: 'Activo', valueClassName: 'text-emerald-600' },
        ]}
      />

      <div className="space-y-4">
        <ModalForm title="Registrar evento de auditoría" triggerLabel="Registrar evento">
        <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); createEventoMutation.mutate({ id_registro: form.id_registro || undefined, id_admin: form.id_admin || undefined, tabla: form.tabla || undefined, accion: form.accion, ip: form.ip || undefined }); }}>
          <h2 className="text-lg font-semibold text-slate-800">Registrar evento</h2>
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={form.id_registro} onChange={(e) => setForm({ ...form, id_registro: e.target.value })} placeholder="ID registro" />
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={form.id_admin} onChange={(e) => setForm({ ...form, id_admin: e.target.value })} placeholder="ID admin" />
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={form.tabla} onChange={(e) => setForm({ ...form, tabla: e.target.value })} placeholder="Tabla" />
          <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={form.accion} onChange={(e) => setForm({ ...form, accion: e.target.value })}>
            <option value="crear">Crear</option>
            <option value="actualizar">Actualizar</option>
            <option value="eliminar">Eliminar</option>
            <option value="login">Login</option>
          </select>
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={form.ip} onChange={(e) => setForm({ ...form, ip: e.target.value })} placeholder="IP" />
          <button type="submit" className="w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600">Guardar evento</button>
        </form>
        </ModalForm>

        <AuditoriaEventTable eventos={eventos} />
      </div>
    </div>
  );
};
