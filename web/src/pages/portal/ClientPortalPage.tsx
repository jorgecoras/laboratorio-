import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clientPortalApi } from '../../api/client-portal.api';
import { useAuthStore } from '../../store/auth.store';
import { PortalHero } from '../../components/portal/PortalHero';
import { StatsCards } from '../../components/portal/StatsCards';
import { QuoteCard } from '../../components/portal/QuoteCard';
import { SolicitudesSection } from '../../components/portal/SolicitudesSection';
import { EntregasSection } from '../../components/portal/EntregasSection';
import { MensajesSection } from '../../components/portal/MensajesSection';
import { ChatAsistente } from '../../components/portal/ChatAsistente';
import { ClientSidebar, type PortalVista } from '../../components/portal/ClientSidebar';
import { ModuleTabs } from '../../components/layout/ModuleTabs';
import type { SolicitudPayload } from '../../components/portal/FormularioSolicitud';
import type { QuoteResponsePayload } from '../../components/portal/QuoteCard';
import type { ClientMessagePayload } from '../../components/portal/SolicitudesSection';

const mobileTabs: ReadonlyArray<{ value: PortalVista; label: string }> = [
  { value: 'resumen', label: 'Resumen' },
  { value: 'cotizaciones', label: 'Cotiz.' },
  { value: 'solicitudes', label: 'Solicitudes' },
  { value: 'informes', label: 'Informes' },
  { value: 'mensajes', label: 'Mensajes' },
];

export const ClientPortalPage = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [vista, setVista] = useState<PortalVista>('resumen');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['portal-cliente'],
    queryFn: clientPortalApi.getPortal,
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });
  const {
    data: serviceCatalog = [],
    isLoading: catalogLoading,
    error: rawCatalogError,
  } = useQuery({
    queryKey: ['portal-cliente-catalogo-servicios'],
    queryFn: clientPortalApi.getServiceCatalog,
    staleTime: 1000 * 60 * 10,
  });
  const catalogError = rawCatalogError instanceof Error
    ? rawCatalogError
    : rawCatalogError ? new Error('Error desconocido.') : null;

  const invalidatePortal = () =>
    queryClient.invalidateQueries({ queryKey: ['portal-cliente'] });

  const requestMutation = useMutation({
    mutationFn: clientPortalApi.createRequest,
    onSuccess: invalidatePortal,
  });

  const responseMutation = useMutation({
    mutationFn: (payload: QuoteResponsePayload) => clientPortalApi.respondToQuote(payload),
    onSuccess: invalidatePortal,
  });

  const messageMutation = useMutation({
    mutationFn: (payload: ClientMessagePayload) => clientPortalApi.sendMessage(payload),
    onSuccess: invalidatePortal,
  });

  const handleSubmitRequest = (payload: SolicitudPayload) => requestMutation.mutateAsync(payload);
  const handleRespondQuote = (payload: QuoteResponsePayload) => responseMutation.mutateAsync(payload);
  const handleSendMessage = (payload: ClientMessagePayload) => messageMutation.mutateAsync(payload);

  const counts = {
    cotizaciones: data?.cotizaciones.length ?? 0,
    solicitudes: data?.solicitudes.length ?? 0,
    informes: data?.entregas.length ?? 0,
    mensajes: data?.mensajes.length ?? 0,
  };

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <ClientSidebar
        vista={vista}
        onChange={setVista}
        counts={counts}
        razonSocial={data?.cliente.razon_social}
        correo={user?.correo}
        onLogout={logout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header móvil */}
        <div className="md:hidden sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">🔬</span>
              <div>
                <p className="text-sm font-bold leading-tight">LaboratórioSys</p>
                <p className="text-[11px] text-slate-500">Portal de cliente</p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Salir
            </button>
          </div>
          <div className="px-4 pb-3">
            <ModuleTabs tabs={mobileTabs} activeTab={vista} onChange={(value) => setVista(value)} />
          </div>
        </div>

        <main className="flex-1 px-5 py-8 space-y-8">
          <PortalHero
            razonSocial={data?.cliente.razon_social}
            onSubmitRequest={handleSubmitRequest}
            requestPending={requestMutation.isPending}
            requestError={requestMutation.error}
            catalog={serviceCatalog}
            catalogLoading={catalogLoading}
            catalogError={catalogError}
            onModalClose={requestMutation.reset}
          />

          {isLoading && <div className="rounded-xl bg-white p-8 text-center text-slate-600">Cargando tu portal…</div>}
          {isError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {error instanceof Error ? error.message : 'No se pudo cargar la información del portal.'}
            </div>
          )}

          {data && (
            <>
              {vista === 'resumen' && (
                <>
                  <StatsCards
                    solicitudes={data.solicitudes.length}
                    cotizaciones={data.cotizaciones.length}
                    mensajes={data.mensajes.length}
                    entregas={data.entregas.length}
                  />
                  <MensajesSection mensajes={data.mensajes} />
                </>
              )}

              {vista === 'cotizaciones' && (
                <section className="space-y-4">
                  <div>
                    <h2 className="text-xl font-bold">Mis cotizaciones</h2>
                    <p className="text-sm text-slate-500">Las cotizaciones emitidas por el laboratorio aparecerán aquí.</p>
                  </div>
                  {data.cotizaciones.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">Aún no tienes cotizaciones.</p>
                  ) : (
                    <div className="grid gap-4 xl:grid-cols-2">
                      {data.cotizaciones.map((quote) => (
                        <QuoteCard
                          key={quote.id_envio}
                          quote={quote}
                          onRespond={handleRespondQuote}
                          isPending={responseMutation.isPending}
                          error={responseMutation.error}
                          onModalClose={responseMutation.reset}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {vista === 'solicitudes' && (
                <section>
                  <SolicitudesSection
                    solicitudes={data.solicitudes}
                    onSendMessage={handleSendMessage}
                    isPending={messageMutation.isPending}
                    error={messageMutation.error}
                    onModalClose={messageMutation.reset}
                  />
                </section>
              )}

              {vista === 'informes' && (
                <section>
                  <EntregasSection entregas={data.entregas} />
                </section>
              )}

              {vista === 'mensajes' && (
                <MensajesSection mensajes={data.mensajes} />
              )}
            </>
          )}
        </main>
      </div>

      {/* Chat flotante del asistente IA */}
      <ChatAsistente />
    </div>
  );
};
