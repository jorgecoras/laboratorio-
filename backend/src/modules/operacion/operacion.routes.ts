import { Router } from 'express';
import * as operacionController from './operacion.controller';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(requireAdmin);

router.get('/', operacionController.listOrdenesServicio);
router.post('/', operacionController.createOrdenServicio);
router.put('/:id', operacionController.updateOrdenServicio);
router.delete('/:id', operacionController.deleteOrdenServicio);

router.get('/resumen', operacionController.getResumen);

router.get('/:id/costos-reales', operacionController.listCostosReales);
router.post('/costos-reales', operacionController.createCostoReal);

export default router;
