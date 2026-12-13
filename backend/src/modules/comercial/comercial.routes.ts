import { Router } from 'express';
import * as comercialController from './comercial.controller';
import * as portalAuthController from '../portal/portal.auth.controller';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(requireAdmin);

// Crear usuario de acceso al portal para un cliente existente (Opción A)
router.post('/clientes/:id/usuario', portalAuthController.crearUsuario);

router.get('/clientes', comercialController.listClientes);
router.post('/clientes', comercialController.createCliente);
router.put('/clientes/:id', comercialController.updateCliente);
router.delete('/clientes/:id', comercialController.deleteCliente);

router.get('/tipos-servicio', comercialController.listTiposServicio);
router.post('/tipos-servicio', comercialController.createTipoServicio);
router.put('/tipos-servicio/:id', comercialController.updateTipoServicio);
router.delete('/tipos-servicio/:id', comercialController.deleteTipoServicio);

router.get('/servicios', comercialController.listServicios);
router.post('/servicios', comercialController.createServicio);
router.put('/servicios/:id', comercialController.updateServicio);
router.delete('/servicios/:id', comercialController.deleteServicio);

router.get('/solicitudes', comercialController.listSolicitudes);
router.post('/solicitudes', comercialController.createSolicitud);

router.get('/cotizaciones', comercialController.listCotizaciones);
router.post('/cotizaciones', comercialController.createCotizacion);
router.post('/cotizaciones/manual', comercialController.createCotizacionManual);
router.post('/cotizaciones/:id/versiones', comercialController.createCotizacionVersion);
router.post('/versiones/:id/detalles', comercialController.addCotizacionDetalle);
router.put('/detalles/:id', comercialController.updateCotizacionDetallePrecio);
router.post('/versiones/:id/cargos-adicionales', comercialController.addCotizacionCargoAdicional);
router.post('/cotizaciones/:id/enviar', comercialController.sendCotizacion);
router.delete('/cotizaciones/:id', comercialController.deleteCotizacion);

export default router;
