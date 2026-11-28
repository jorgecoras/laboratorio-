SELECT c.codigo, c.estado, cl.razon_social, cd.cantidad, cd.precio_unit, srv.nombre
FROM "comercial_Cotizacion" c
JOIN "comercial_Cliente" cl ON cl.id_cliente = c.id_cliente
JOIN "comercial_CotizacionVersion" v ON v.id_cotizacion = c.id_cotizacion
JOIN "comercial_CotizacionDetalle" cd ON cd.id_version = v.id_version
JOIN "comercial_Servicio" srv ON srv.id_servicio = cd.id_servicio
WHERE c.codigo = 'COT-2026-937CE769';
