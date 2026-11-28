-- Borrar todos los datos de prueba (clientes 1-10 y todo lo relacionado)

-- Portal
DELETE FROM "portal_EventoPortal" WHERE id_cliente IN (SELECT id_cliente FROM "comercial_Cliente" WHERE id_cliente LIKE 'cliente-%');
DELETE FROM "portal_EntregaInforme" WHERE id_cliente IN (SELECT id_cliente FROM "comercial_Cliente" WHERE id_cliente LIKE 'cliente-%');
DELETE FROM "portal_Mensaje" WHERE id_solicitud IN (SELECT id_solicitud FROM "comercial_SolicitudCotizacion" WHERE id_cliente LIKE 'cliente-%');
DELETE FROM "portal_RespuestaClienteCotizacion" WHERE id_usuario_cliente IN (SELECT id_usuario_cliente FROM "seguridad_UsuarioCliente" WHERE id_cliente LIKE 'cliente-%');
DELETE FROM "portal_EnvioCotizacion" WHERE id_cliente IN (SELECT id_cliente FROM "comercial_Cliente" WHERE id_cliente LIKE 'cliente-%');

-- Tokens de recuperación
DELETE FROM "seguridad_TokenRecuperacionCliente" WHERE id_usuario_cliente IN (SELECT id_usuario_cliente FROM "seguridad_UsuarioCliente" WHERE id_cliente LIKE 'cliente-%');

-- Usuarios cliente
DELETE FROM "seguridad_UsuarioCliente" WHERE id_cliente LIKE 'cliente-%';

-- Componentes de costo y detalles de cotización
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

DELETE FROM "comercial_CotizacionVersion"
WHERE id_cotizacion IN (
    SELECT id_cotizacion FROM "comercial_Cotizacion" WHERE id_cliente LIKE 'cliente-%'
);

-- Cotizaciones
DELETE FROM "comercial_Cotizacion" WHERE id_cliente LIKE 'cliente-%';

-- Solicitudes
DELETE FROM "comercial_UbicacionMuestreoSolicitada"
WHERE id_solicitud IN (SELECT id_solicitud FROM "comercial_SolicitudCotizacion" WHERE id_cliente LIKE 'cliente-%');

DELETE FROM "comercial_SolicitudDetalleAmbiental"
WHERE id_solicitud IN (SELECT id_solicitud FROM "comercial_SolicitudCotizacion" WHERE id_cliente LIKE 'cliente-%');

DELETE FROM "comercial_ConsultaCliente" WHERE id_cliente LIKE 'cliente-%';
DELETE FROM "comercial_SolicitudCotizacion" WHERE id_cliente LIKE 'cliente-%';

-- Clientes de prueba
DELETE FROM "comercial_Cliente" WHERE id_cliente LIKE 'cliente-%';

SELECT 
  (SELECT COUNT(*) FROM "comercial_Cliente") as clientes_restantes,
  (SELECT COUNT(*) FROM "comercial_Cotizacion") as cotizaciones_restantes,
  (SELECT COUNT(*) FROM "comercial_SolicitudCotizacion") as solicitudes_restantes;
