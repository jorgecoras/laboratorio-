-- Borrar todos los datos de prueba en orden correcto de dependencias

-- 1. Auditoria
DELETE FROM "auditoria_Evento" WHERE id_registro IN (SELECT id_solicitud::text FROM "comercial_SolicitudCotizacion" WHERE id_cliente LIKE 'cliente-%');

-- 2. Portal
DELETE FROM "portal_EventoPortal" WHERE id_cliente LIKE 'cliente-%';
DELETE FROM "portal_EntregaInforme" WHERE id_cliente LIKE 'cliente-%';

-- 3. Laboratorio (informes y resultados vinculados a órdenes de servicio de prueba)
DELETE FROM "laboratorio_RectificacionInforme"
WHERE id_informe_original IN (
    SELECT i.id_informe FROM "laboratorio_Informe" i
    JOIN "operacion_OrdenServicio" os ON os.id_orden_servicio = i.id_orden_servicio
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "portal_EntregaInforme"
WHERE id_informe IN (
    SELECT i.id_informe FROM "laboratorio_Informe" i
    JOIN "operacion_OrdenServicio" os ON os.id_orden_servicio = i.id_orden_servicio
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "laboratorio_ResultadoInforme"
WHERE id_informe IN (
    SELECT i.id_informe FROM "laboratorio_Informe" i
    JOIN "operacion_OrdenServicio" os ON os.id_orden_servicio = i.id_orden_servicio
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "laboratorio_Informe"
WHERE id_orden_servicio IN (
    SELECT os.id_orden_servicio FROM "operacion_OrdenServicio" os
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "laboratorio_AnalisisProgramado"
WHERE id_orden_servicio IN (
    SELECT os.id_orden_servicio FROM "operacion_OrdenServicio" os
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "laboratorio_Muestra"
WHERE id_orden_servicio IN (
    SELECT os.id_orden_servicio FROM "operacion_OrdenServicio" os
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

-- 4. Inventario movimientos vinculados a OS de prueba
DELETE FROM "inventario_ConteoFisicoDetalle"
WHERE id_movimiento_ajuste IN (
    SELECT m.id_movimiento FROM "inventario_Movimiento" m
    JOIN "operacion_OrdenServicio" os ON os.id_orden_servicio = m.id_orden_servicio
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "inventario_Movimiento"
WHERE id_orden_servicio IN (
    SELECT os.id_orden_servicio FROM "operacion_OrdenServicio" os
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

-- 5. ML vinculado a OS de prueba
DELETE FROM "ml_EvaluacionPrediccion"
WHERE id_prediccion IN (
    SELECT p.id_prediccion FROM "ml_Prediccion" p
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = p.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "comercial_ComponenteCostoCotizacion"
WHERE id_prediccion IN (
    SELECT p.id_prediccion FROM "ml_Prediccion" p
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = p.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "ml_Prediccion"
WHERE id_version_cotizacion IN (
    SELECT cv.id_version FROM "comercial_CotizacionVersion" cv
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "ml_EjemploEntrenamiento"
WHERE id_orden_servicio IN (
    SELECT os.id_orden_servicio FROM "operacion_OrdenServicio" os
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

-- 6. Costos reales y OS
DELETE FROM "operacion_CostoRealOrden"
WHERE id_orden_servicio IN (
    SELECT os.id_orden_servicio FROM "operacion_OrdenServicio" os
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "compras_RequerimientoOrdenServicio"
WHERE id_orden_servicio IN (
    SELECT os.id_orden_servicio FROM "operacion_OrdenServicio" os
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = os.id_version_cotizacion
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "operacion_OrdenServicio"
WHERE id_version_cotizacion IN (
    SELECT cv.id_version FROM "comercial_CotizacionVersion" cv
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

-- 7. Versiones y detalles de cotización
DELETE FROM "comercial_ComponenteCostoCotizacion"
WHERE id_detalle IN (
    SELECT cd.id_detalle FROM "comercial_CotizacionDetalle" cd
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = cd.id_version
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "comercial_ParametroOfertado"
WHERE id_detalle IN (
    SELECT cd.id_detalle FROM "comercial_CotizacionDetalle" cd
    JOIN "comercial_CotizacionVersion" cv ON cv.id_version = cd.id_version
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "comercial_CotizacionDetalle"
WHERE id_version IN (
    SELECT cv.id_version FROM "comercial_CotizacionVersion" cv
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "comercial_CondicionVersionCotizacion"
WHERE id_version IN (
    SELECT cv.id_version FROM "comercial_CotizacionVersion" cv
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "comercial_EntregableOfertado"
WHERE id_version IN (
    SELECT cv.id_version FROM "comercial_CotizacionVersion" cv
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "portal_EnvioCotizacion"
WHERE id_version IN (
    SELECT cv.id_version FROM "comercial_CotizacionVersion" cv
    JOIN "comercial_Cotizacion" c ON c.id_cotizacion = cv.id_cotizacion
    WHERE c.id_cliente LIKE 'cliente-%'
);

DELETE FROM "comercial_CotizacionVersion"
WHERE id_cotizacion IN (
    SELECT id_cotizacion FROM "comercial_Cotizacion" WHERE id_cliente LIKE 'cliente-%'
);

-- 8. Cotizaciones
DELETE FROM "datos_DocumentoCotizacionHistorica"
WHERE id_cotizacion IN (SELECT id_cotizacion FROM "comercial_Cotizacion" WHERE id_cliente LIKE 'cliente-%');

DELETE FROM "comercial_Cotizacion" WHERE id_cliente LIKE 'cliente-%';

-- 9. Solicitudes
DELETE FROM "portal_Mensaje"
WHERE id_solicitud IN (SELECT id_solicitud FROM "comercial_SolicitudCotizacion" WHERE id_cliente LIKE 'cliente-%');

DELETE FROM "comercial_ConsultaCliente" WHERE id_cliente LIKE 'cliente-%';

DELETE FROM "comercial_UbicacionMuestreoSolicitada"
WHERE id_solicitud IN (SELECT id_solicitud FROM "comercial_SolicitudCotizacion" WHERE id_cliente LIKE 'cliente-%');

DELETE FROM "comercial_SolicitudDetalleAmbiental"
WHERE id_solicitud IN (SELECT id_solicitud FROM "comercial_SolicitudCotizacion" WHERE id_cliente LIKE 'cliente-%');

DELETE FROM "comercial_SolicitudCotizacion" WHERE id_cliente LIKE 'cliente-%';

-- 10. Tokens y usuarios cliente
DELETE FROM "seguridad_TokenRecuperacionCliente"
WHERE id_usuario_cliente IN (SELECT id_usuario_cliente FROM "seguridad_UsuarioCliente" WHERE id_cliente LIKE 'cliente-%');

DELETE FROM "portal_RespuestaClienteCotizacion"
WHERE id_usuario_cliente IN (SELECT id_usuario_cliente FROM "seguridad_UsuarioCliente" WHERE id_cliente LIKE 'cliente-%');

DELETE FROM "portal_Mensaje"
WHERE id_usuario_cliente IN (SELECT id_usuario_cliente FROM "seguridad_UsuarioCliente" WHERE id_cliente LIKE 'cliente-%');

DELETE FROM "portal_EventoPortal"
WHERE id_usuario_cliente IN (SELECT id_usuario_cliente FROM "seguridad_UsuarioCliente" WHERE id_cliente LIKE 'cliente-%');

DELETE FROM "seguridad_UsuarioCliente" WHERE id_cliente LIKE 'cliente-%';

-- 11. Clientes de prueba
DELETE FROM "comercial_Cliente" WHERE id_cliente LIKE 'cliente-%';

-- Resultado final
SELECT
  (SELECT COUNT(*) FROM "comercial_Cliente") as clientes,
  (SELECT COUNT(*) FROM "comercial_Cotizacion") as cotizaciones,
  (SELECT COUNT(*) FROM "comercial_SolicitudCotizacion") as solicitudes,
  (SELECT COUNT(*) FROM "seguridad_UsuarioCliente") as usuarios_cliente;
