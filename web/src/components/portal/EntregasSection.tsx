import { useState } from 'react';
import { PDFDownloadLink, PDFViewer } from '@react-pdf/renderer';
import type { ClientPortalDelivery } from '../../api/client-portal.api';
import { CotizacionPDFDoc } from '../../pages/pdf/CotizacionPDF';
import { cotizacionFromInforme } from '../../pages/pdf/cotizacionFromInforme';

interface EntregasSectionProps {
  entregas: ClientPortalDelivery[];
}

export const EntregasSection = ({ entregas }: EntregasSectionProps) => {
  const [previewId, setPreviewId] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Informes entregados</h2>
        <p className="text-sm text-slate-500">Documentos PDF finales compartidos contigo.</p>
      </div>
      {entregas.length === 0 ? (
        <p className="rounded-xl bg-white p-5 text-sm text-slate-500">Aún no tienes informes entregados.</p>
      ) : entregas.map((delivery) => {
        const cotizacionPdf = cotizacionFromInforme(delivery.informe);
        const isPreviewOpen = previewId === delivery.id_entrega;

        return (
          <article key={delivery.id_entrega} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h3 className="font-semibold">{cotizacionPdf?.codigo ?? delivery.informe.codigo}</h3>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-500">{new Date(delivery.entregado_en).toLocaleDateString()}</span>
                {cotizacionPdf && (
                  <>
                    <button
                      type="button"
                      onClick={() => setPreviewId(isPreviewOpen ? null : delivery.id_entrega)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {isPreviewOpen ? 'Cerrar informe' : 'Ver informe'}
                    </button>
                    <PDFDownloadLink
                      document={<CotizacionPDFDoc cotizacion={cotizacionPdf} />}
                      fileName={`${cotizacionPdf.codigo}.pdf`}
                      className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      {({ loading }) => loading ? 'Preparando PDF…' : 'Descargar PDF'}
                    </PDFDownloadLink>
                  </>
                )}
              </div>
            </div>
            <p className="mt-1 text-xs text-slate-500">Estado: {delivery.informe.estado}</p>
            {isPreviewOpen && cotizacionPdf && (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-700">
                  Vista previa — {cotizacionPdf.codigo}
                </div>
                <div className="h-[70vh] min-h-[480px]">
                  <PDFViewer width="100%" height="100%" style={{ border: 'none' }}>
                    <CotizacionPDFDoc cotizacion={cotizacionPdf} />
                  </PDFViewer>
                </div>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
};
