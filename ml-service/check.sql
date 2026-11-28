SELECT
  (SELECT COUNT(*) FROM "ml_EjemploEntrenamiento") as ejemplos_ml,
  (SELECT COUNT(*) FROM "datos_RegistroRecopilado") as registros,
  (SELECT COUNT(*) FROM "datos_DocumentoCotizacionHistorica") as documentos,
  (SELECT COUNT(*) FROM "comercial_Cliente") as clientes,
  (SELECT COUNT(*) FROM "ml_Dataset") as datasets;
