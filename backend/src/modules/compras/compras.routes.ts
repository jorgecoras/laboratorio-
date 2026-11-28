import { Router } from 'express';
import * as comprasController from './compras.controller';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(requireAdmin);

router.get('/proveedores', comprasController.listProveedores);
router.post('/proveedores', comprasController.createProveedor);
router.put('/proveedores/:id', comprasController.updateProveedor);
router.delete('/proveedores/:id', comprasController.deleteProveedor);

router.get('/requerimientos', comprasController.listRequerimientos);
router.post('/requerimientos', comprasController.createRequerimiento);
router.put('/requerimientos/:id', comprasController.updateRequerimiento);
router.delete('/requerimientos/:id', comprasController.deleteRequerimiento);

router.get('/ordenes-compra', comprasController.listOrdenesCompra);
router.post('/ordenes-compra', comprasController.createOrdenCompra);
router.put('/ordenes-compra/:id', comprasController.updateOrdenCompra);
router.delete('/ordenes-compra/:id', comprasController.deleteOrdenCompra);

router.get('/recepciones', comprasController.listRecepciones);
router.post('/recepciones', comprasController.createRecepcion);

export default router;
