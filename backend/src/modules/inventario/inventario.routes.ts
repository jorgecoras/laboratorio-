import { Router } from 'express';
import * as inventarioController from './inventario.controller';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(requireAdmin);

router.get('/almacenes', inventarioController.listAlmacenes);
router.post('/almacenes', inventarioController.createAlmacen);
router.put('/almacenes/:id', inventarioController.updateAlmacen);
router.delete('/almacenes/:id', inventarioController.deleteAlmacen);

router.get('/items', inventarioController.listItems);
router.post('/items', inventarioController.createItem);
router.put('/items/:id', inventarioController.updateItem);
router.delete('/items/:id', inventarioController.deleteItem);

router.get('/lotes', inventarioController.listLotes);
router.post('/lotes', inventarioController.createLote);

router.get('/movimientos', inventarioController.listMovimientos);
router.post('/movimientos', inventarioController.createMovimiento);

export default router;
