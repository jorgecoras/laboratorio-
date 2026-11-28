SELECT
  (SELECT COUNT(*) FROM "comercial_Cotizacion") as cotizaciones,
  (SELECT COUNT(*) FROM "comercial_CotizacionVersion") as versiones,
  (SELECT COUNT(*) FROM "comercial_CotizacionDetalle") as detalles,
  (SELECT COUNT(*) FROM "comercial_Cliente") as clientes,
  (SELECT COUNT(*) FROM "comercial_Servicio") as servicios,
  (SELECT COUNT(*) FROM "comercial_TipoServicio") as tipos_servicio,
  (SELECT COUNT(*) FROM "comercial_HistorialCostoServicio") as historial_costos;
