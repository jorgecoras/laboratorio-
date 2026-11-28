import type { Cotizacion } from '../../types/comercial';
import type { Informe } from '../../types/laboratorio';

export const cotizacionFromInforme = (informe: Informe): Cotizacion | undefined => {
  const version = informe.orden_servicio?.version_cotizacion;
  const cotizacion = version?.cotizacion;
  if (!version || !cotizacion) return undefined;

  return {
    ...cotizacion,
    versiones: [{
      id_version: version.id_version,
      numero_version: version.numero_version,
      detalles: version.detalles,
      cargos_adicionales: version.cargos_adicionales,
      predicciones_ml: version.predicciones_ml,
    }],
  };
};
