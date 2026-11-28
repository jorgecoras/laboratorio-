-- Borrar servicios y tipos de prueba (servicio-X, tipo-servicio-X)

-- Componentes de costo ligados a detalles con servicios de prueba
DELETE FROM "comercial_ComponenteCostoCotizacion"
WHERE id_detalle IN (
    SELECT id_detalle FROM "comercial_CotizacionDetalle"
    WHERE id_servicio LIKE 'servicio-%'
);

DELETE FROM "comercial_ParametroOfertado"
WHERE id_detalle IN (
    SELECT id_detalle FROM "comercial_CotizacionDetalle"
    WHERE id_servicio LIKE 'servicio-%'
);

DELETE FROM "laboratorio_AnalisisProgramado"
WHERE id_detalle_cotizacion IN (
    SELECT id_detalle FROM "comercial_CotizacionDetalle"
    WHERE id_servicio LIKE 'servicio-%'
);

DELETE FROM "comercial_CotizacionDetalle" WHERE id_servicio LIKE 'servicio-%';

-- Recetas de servicio
DELETE FROM "comercial_RecetaServicio" WHERE id_servicio LIKE 'servicio-%';

-- Historial de costos
DELETE FROM "comercial_HistorialCostoServicio" WHERE id_servicio LIKE 'servicio-%';

-- Servicios de prueba
DELETE FROM "comercial_Servicio" WHERE id_servicio LIKE 'servicio-%';

-- Tipos de servicio de prueba (los que no tienen servicios reales)
DELETE FROM "comercial_TipoServicio" WHERE id_tipo_servicio LIKE 'tipo-servicio-%';

-- Verificar resultado
SELECT
  (SELECT COUNT(*) FROM "comercial_Servicio") as servicios,
  (SELECT COUNT(*) FROM "comercial_TipoServicio") as tipos_servicio;
