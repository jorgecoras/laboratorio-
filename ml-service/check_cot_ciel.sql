SELECT 
  c.codigo, c.estado as estado_cot,
  s.estado as estado_solicitud,
  cl.razon_social as cliente,
  v.numero_version,
  srv.nombre as servicio,
  cd.cantidad,
  cd.precio_unit,
  (cd.cantidad * cd.precio_unit) as subtotal
FROM "comercial_Cotizacion" c
JOIN "comercial_Cliente" cl ON cl.id_cliente = c.id_cliente
JOIN "comercial_SolicitudCotizacion" s ON s.id_solicitud = c.id_solicitud
JOIN "comercial_CotizacionVersion" v ON v.id_cotizacion = c.id_cotizacion
JOIN "comercial_CotizacionDetalle" cd ON cd.id_version = v.id_version
JOIN "comercial_Servicio" srv ON srv.id_servicio = cd.id_servicio
WHERE c.codigo = 'COT-2026-937CE769';
