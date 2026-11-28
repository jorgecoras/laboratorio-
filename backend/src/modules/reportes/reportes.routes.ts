import { Router } from 'express';
import * as reportesController from './reportes.controller';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(requireAdmin);

router.get('/reportes', reportesController.listReportesGenerados);
router.post('/reportes', reportesController.createReporteGenerado);

router.get('/indicadores', reportesController.listIndicadoresHistoricos);
router.post('/indicadores', reportesController.createIndicadorHistorico);

router.get('/consultas', reportesController.listConsultasGuardadas);
router.post('/consultas', reportesController.createConsultaGuardada);

router.get('/resumen', reportesController.getResumen);

export default router;
