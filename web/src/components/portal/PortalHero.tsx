import { useState } from 'react';
import { ModalForm } from '../ui/ModalForm';
import { FormularioSolicitud, type SolicitudPayload } from './FormularioSolicitud';
import type { ClientCatalogCategory } from '../../api/client-portal.api';

interface PortalHeroProps {
  razonSocial?: string;
  onSubmitRequest: (payload: SolicitudPayload) => Promise<unknown>;
  requestPending: boolean;
  requestError: Error | null;
  catalog: ClientCatalogCategory[];
  catalogLoading: boolean;
  catalogError: Error | null;
  onModalClose: () => void;
}

export const PortalHero = ({
  razonSocial,
  onSubmitRequest,
  requestPending,
  requestError,
  catalog,
  catalogLoading,
  catalogError,
  onModalClose,
}: PortalHeroProps) => {
  const [requestOpen, setRequestOpen] = useState(false);

  const handleSubmit = async (payload: SolicitudPayload) => {
    try {
      await onSubmitRequest(payload);
      setRequestOpen(false);
    } catch {
      // El error se muestra vía requestError; el modal permanece abierto.
    }
  };

  return (
    <section className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-700 to-cyan-600 p-6 text-white shadow-sm sm:flex-row sm:items-center">
      <div>
        <h2 className="text-2xl font-bold">Hola, {razonSocial ?? 'bienvenido'}</h2>
        <p className="mt-1 text-sm text-blue-50">Consulta tus cotizaciones, solicitudes e informes desde un solo lugar.</p>
      </div>
      <ModalForm
        title="Solicitar una cotización"
        triggerLabel="+ Solicitar cotización"
        open={requestOpen}
        onOpen={() => setRequestOpen(true)}
        onClose={() => {
          setRequestOpen(false);
          onModalClose();
        }}
      >
        <FormularioSolicitud
          onSubmit={handleSubmit}
          isPending={requestPending}
          error={requestError}
          catalog={catalog}
          catalogLoading={catalogLoading}
          catalogError={catalogError}
        />
      </ModalForm>
    </section>
  );
};
