import { Router } from 'express';
import * as auditoriaController from './auditoria.controller';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(requireAdmin);

router.get('/', auditoriaController.listEventos);
router.post('/', auditoriaController.createEvento);
router.get('/resumen', auditoriaController.getResumen);

export default router;
