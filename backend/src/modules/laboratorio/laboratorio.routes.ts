import { Router } from 'express';
import * as laboratorioController from './laboratorio.controller';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(requireAdmin);

router.get('/parametros', laboratorioController.listParametros);
router.post('/parametros', laboratorioController.createParametro);
router.put('/parametros/:id', laboratorioController.updateParametro);
router.delete('/parametros/:id', laboratorioController.deleteParametro);

router.get('/muestras', laboratorioController.listMuestras);
router.post('/muestras', laboratorioController.createMuestra);
router.put('/muestras/:id', laboratorioController.updateMuestra);

router.get('/analisis', laboratorioController.listAnalisis);
router.post('/analisis', laboratorioController.createAnalisis);
router.put('/analisis/:id', laboratorioController.updateAnalisis);

router.get('/informes', laboratorioController.listInformes);
router.post('/informes/generar-pendientes', laboratorioController.generateMissingApprovedReports);
router.post('/informes', laboratorioController.createInforme);
router.put('/informes/:id', laboratorioController.updateInforme);

router.get('/resultados', laboratorioController.listResultados);
router.post('/resultados', laboratorioController.createResultadoInforme);
router.put('/resultados/:id', laboratorioController.updateResultadoInforme);

router.get('/resumen', laboratorioController.getResumen);

export default router;
