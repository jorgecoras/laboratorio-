SELECT id_dataset, codigo, nombre FROM "ml_Dataset" LIMIT 5;
SELECT id_modelo, nombre, estado, version FROM "ml_Modelo" LIMIT 5;
SELECT COUNT(*) as predicciones FROM "ml_Prediccion";
SELECT COUNT(*) as ejemplos FROM "ml_EjemploEntrenamiento";
