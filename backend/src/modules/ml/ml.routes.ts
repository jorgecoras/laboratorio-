import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import * as c from './ml.controller';

const router = Router();
router.use(authenticate);

// Predicción
router.post('/predict', c.predecir);
router.get('/metrics', c.metricas);
router.post('/retrain', c.reentrenar);
router.get('/resumen', c.resumen);

// Predicciones (historial)
router.get('/predicciones', c.ultimasPredicciones);
router.get('/predicciones/version/:id_version', c.prediccionesPorVersion);
router.post('/predicciones', c.createPrediccion);

// Datasets
router.get('/datasets', c.getDatasets);
router.post('/datasets', c.createDataset);

// Modelos
router.get('/modelos', c.getModelos);
router.post('/modelos', c.createModelo);

// Recomendaciones
router.get('/recomendaciones', c.getRecomendaciones);
router.post('/recomendaciones', c.createRecomendacion);

export default router;
