import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { portalApi } from '../../api/portal.api';
import { ModalForm } from '../../components/ui/ModalForm';
import { ModulePageHeader } from '../../components/layout/ModulePageHeader';
import { ModuleSummaryCards } from '../../components/layout/ModuleSummaryCards';
import { ModuleTabs } from '../../components/layout/ModuleTabs';

type PortalTab = 'cotizaciones' | 'respuestas' | 'mensajes' | 'entregas';

const tabs: ReadonlyArray<{ value: PortalTab; label: string }> = [
  { value: 'cotizaciones', label: 'Cotizaciones' },
  { value: 'respuestas', label: 'Respuestas' },
  { value: 'mensajes', label: 'Mensajes' },
  { value: 'entregas', label: 'Entregas' },
];

export const PortalPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<PortalTab>('cotizaciones');
  const [cotizacionForm, setCotizacionForm] = useState({ id_version: '', id_cliente: '', id_admin: '', estado: 'enviada' });
  const [respuestaForm, setRespuestaForm] = useState<{ id_envio: string; id_usuario_cliente: string; decision: 'aprobada' | 'rechazada'; comentario: string }>({ id_envio: '', id_usuario_cliente: '', decision: 'aprobada', comentario: '' });
  const [mensajeForm, setMensajeForm] = useState({ id_solicitud: '', id_admin: '', id_usuario_cliente: '', contenido: '' });
  const [entregaForm, setEntregaForm] = useState({ id_informe: '', id_cliente: '', id_admin: '' });

  const { data: cotizaciones = [] } = useQuery({ queryKey: ['portal-cotizaciones'], queryFn: portalApi.getEnviosCotizacion });
  const { data: respuestas = [] } = useQuery({ queryKey: ['portal-respuestas'], queryFn: portalApi.getRespuestasCotizacion });
  const { data: mensajes = [] } = useQuery({ queryKey: ['portal-mensajes'], queryFn: portalApi.getMensajes });
  const { data: entregas = [] } = useQuery({ queryKey: ['portal-entregas'], queryFn: portalApi.getEntregas });

  const createCotizacionMutation = useMutation({
    mutationFn: portalApi.createEnvioCotizacion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portal-cotizaciones'] });
      setCotizacionForm({ id_version: '', id_cliente: '', id_admin: '', estado: 'enviada' });
    },
  });

  const createRespuestaMutation = useMutation({
    mutationFn: portalApi.createRespuestaCotizacion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portal-respuestas'] });
      setRespuestaForm({ id_envio: '', id_usuario_cliente: '', decision: 'aprobada', comentario: '' });
    },
  });

  const createMensajeMutation = useMutation({
    mutationFn: portalApi.createMensaje,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portal-mensajes'] });
      setMensajeForm({ id_solicitud: '', id_admin: '', id_usuario_cliente: '', contenido: '' });
    },
  });

  const createEntregaMutation = useMutation({
    mutationFn: portalApi.createEntrega,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portal-entregas'] });
      setEntregaForm({ id_informe: '', id_cliente: '', id_admin: '' });
    },
  });

  return (
    <div className="p-8 space-y-8">
      <ModulePageHeader title="Portal" accentClassName="text-emerald-600" />
      <ModuleSummaryCards items={[
        { label: 'Cotizaciones', value: cotizaciones.length },
        { label: 'Respuestas', value: respuestas.length },
        { label: 'Mensajes', value: mensajes.length },
        { label: 'Entregas', value: entregas.length },
      ]} />
      <ModuleTabs tabs={tabs} activeTab={tab} onChange={(value) => setTab(value)} />

      {tab === 'cotizaciones' && (
        <div className="space-y-4">
          <ModalForm title="Enviar cotización" triggerLabel="Enviar cotización">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); createCotizacionMutation.mutate({ id_version: cotizacionForm.id_version, id_cliente: cotizacionForm.id_cliente, id_admin: cotizacionForm.id_admin, estado: cotizacionForm.estado }); }}>
            <h2 className="text-lg font-semibold text-slate-800">Enviar cotización</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={cotizacionForm.id_version} onChange={(e) => setCotizacionForm({ ...cotizacionForm, id_version: e.target.value })} placeholder="ID versión" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={cotizacionForm.id_cliente} onChange={(e) => setCotizacionForm({ ...cotizacionForm, id_cliente: e.target.value })} placeholder="ID cliente" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={cotizacionForm.id_admin} onChange={(e) => setCotizacionForm({ ...cotizacionForm, id_admin: e.target.value })} placeholder="ID admin" />
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={cotizacionForm.estado} onChange={(e) => setCotizacionForm({ ...cotizacionForm, estado: e.target.value })}>
              <option value="enviada">Enviada</option>
              <option value="vista">Vista</option>
              <option value="respondida">Respondida</option>
            </select>
            <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Enviar</button>
          </form>
          </ModalForm>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Versión</th><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Estado</th></tr></thead><tbody>{cotizaciones.map((item) => (<tr key={item.id_envio} className="border-t border-slate-200"><td className="px-4 py-3">{item.id_version}</td><td className="px-4 py-3">{item.cliente?.razon_social ?? item.id_cliente}</td><td className="px-4 py-3">{item.estado}</td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab === 'respuestas' && (
        <div className="space-y-4">
          <ModalForm title="Registrar respuesta de cliente" triggerLabel="Registrar respuesta">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); createRespuestaMutation.mutate({ id_envio: respuestaForm.id_envio, id_usuario_cliente: respuestaForm.id_usuario_cliente, decision: respuestaForm.decision, comentario: respuestaForm.comentario || undefined }); }}>
            <h2 className="text-lg font-semibold text-slate-800">Respuesta del cliente</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={respuestaForm.id_envio} onChange={(e) => setRespuestaForm({ ...respuestaForm, id_envio: e.target.value })} placeholder="ID envío" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={respuestaForm.id_usuario_cliente} onChange={(e) => setRespuestaForm({ ...respuestaForm, id_usuario_cliente: e.target.value })} placeholder="ID usuario cliente" />
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2" value={respuestaForm.decision} onChange={(e) => setRespuestaForm({ ...respuestaForm, decision: e.target.value as 'aprobada' | 'rechazada' })}>
              <option value="aprobada">Aprobada</option>
              <option value="rechazada">Rechazada</option>
            </select>
            <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2" value={respuestaForm.comentario} onChange={(e) => setRespuestaForm({ ...respuestaForm, comentario: e.target.value })} placeholder="Comentario" rows={4} />
            <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Registrar respuesta</button>
          </form>
          </ModalForm>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Envío</th><th className="px-4 py-3">Decisión</th><th className="px-4 py-3">Comentario</th></tr></thead><tbody>{respuestas.map((item) => (<tr key={item.id_respuesta} className="border-t border-slate-200"><td className="px-4 py-3">{item.id_envio}</td><td className="px-4 py-3">{item.decision}</td><td className="px-4 py-3">{item.comentario ?? '-'}</td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab === 'mensajes' && (
        <div className="space-y-4">
          <ModalForm title="Enviar mensaje" triggerLabel="Nuevo mensaje">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); createMensajeMutation.mutate({ id_solicitud: mensajeForm.id_solicitud || undefined, id_admin: mensajeForm.id_admin || undefined, id_usuario_cliente: mensajeForm.id_usuario_cliente || undefined, contenido: mensajeForm.contenido }); }}>
            <h2 className="text-lg font-semibold text-slate-800">Nuevo mensaje</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={mensajeForm.id_solicitud} onChange={(e) => setMensajeForm({ ...mensajeForm, id_solicitud: e.target.value })} placeholder="ID solicitud" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={mensajeForm.id_admin} onChange={(e) => setMensajeForm({ ...mensajeForm, id_admin: e.target.value })} placeholder="ID admin" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={mensajeForm.id_usuario_cliente} onChange={(e) => setMensajeForm({ ...mensajeForm, id_usuario_cliente: e.target.value })} placeholder="ID usuario cliente" />
            <textarea className="w-full rounded-lg border border-slate-300 px-3 py-2" value={mensajeForm.contenido} onChange={(e) => setMensajeForm({ ...mensajeForm, contenido: e.target.value })} placeholder="Contenido" rows={4} />
            <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Enviar mensaje</button>
          </form>
          </ModalForm>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Remitente</th><th className="px-4 py-3">Contenido</th><th className="px-4 py-3">Fecha</th></tr></thead><tbody>{mensajes.map((item) => (<tr key={item.id_mensaje} className="border-t border-slate-200"><td className="px-4 py-3">{item.admin?.correo ?? item.usuario_cliente?.correo ?? 'Sistema'}</td><td className="px-4 py-3">{item.contenido}</td><td className="px-4 py-3">{new Date(item.creado_en).toLocaleDateString()}</td></tr>))}</tbody></table></div>
        </div>
      )}

      {tab === 'entregas' && (
        <div className="space-y-4">
          <ModalForm title="Entrega de informe" triggerLabel="Registrar entrega">
          <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); createEntregaMutation.mutate({ id_informe: entregaForm.id_informe, id_cliente: entregaForm.id_cliente, id_admin: entregaForm.id_admin }); }}>
            <h2 className="text-lg font-semibold text-slate-800">Entrega de informe</h2>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={entregaForm.id_informe} onChange={(e) => setEntregaForm({ ...entregaForm, id_informe: e.target.value })} placeholder="ID informe" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={entregaForm.id_cliente} onChange={(e) => setEntregaForm({ ...entregaForm, id_cliente: e.target.value })} placeholder="ID cliente" />
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={entregaForm.id_admin} onChange={(e) => setEntregaForm({ ...entregaForm, id_admin: e.target.value })} placeholder="ID admin" />
            <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Registrar entrega</button>
          </form>
          </ModalForm>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><table className="min-w-full text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Informe</th><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Entregado</th></tr></thead><tbody>{entregas.map((item) => (<tr key={item.id_entrega} className="border-t border-slate-200"><td className="px-4 py-3">{item.informe?.codigo ?? item.id_informe}</td><td className="px-4 py-3">{item.cliente?.razon_social ?? item.id_cliente}</td><td className="px-4 py-3">{new Date(item.entregado_en).toLocaleDateString()}</td></tr>))}</tbody></table></div>
        </div>
      )}
    </div>
  );
};
