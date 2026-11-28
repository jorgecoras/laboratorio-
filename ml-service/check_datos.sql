-- Ver datos en BD
SELECT 
  (SELECT COUNT(*) FROM "ml_EjemploEntrenamiento") as ejemplos_ml,
  (SELECT COUNT(*) FROM "datos_RegistroRecopilado") as registros_recopilados,
  (SELECT COUNT(*) FROM "datos_DocumentoCotizacionHistorica") as documentos_historicos;

-- Ver estructura de registros recopilados
SELECT 
  r.id_registro_captura,
  r.id_lote_captura,
  r.procesado,
  r.datos_raw->>'archivo' as archivo,
  r.datos_raw->>'anio' as anio,
  r.datos_raw->>'target' as monto,
  length(r.datos_raw->>'texto_muestra') as chars_texto
FROM "datos_RegistroRecopilado" r
LIMIT 5;

-- Ver por año
SELECT 
  datos_raw->>'anio' as anio,
  COUNT(*) as total,
  AVG((datos_raw->>'target')::float) as promedio_monto
FROM "datos_RegistroRecopilado"
WHERE datos_raw->>'anio' IS NOT NULL
GROUP BY datos_raw->>'anio'
ORDER BY anio;
