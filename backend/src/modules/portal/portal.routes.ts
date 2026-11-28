import { Router } from 'express';
import * as portalController from './portal.controller';
import * as portalAuthController from './portal.auth.controller';
import { authenticate, requireAdmin, requireClient } from '../../middlewares/auth.middleware';

const router = Router();

// ── Auth de cliente (público) ─────────────────────────────────────────────────
router.post('/auth/register', portalAuthController.register);
router.post('/auth/login',    portalAuthController.login);

// ── Rutas autenticadas ────────────────────────────────────────────────────────
router.use(authenticate);

router.get('/cliente', requireClient, portalController.getClientPortal);
router.get('/cliente/catalogo-servicios', requireClient, portalController.getClientServiceCatalog);
router.post('/cliente/solicitudes', requireClient, portalController.createClientRequest);
router.post('/cliente/respuestas', requireClient, portalController.respondToClientQuote);
router.post('/cliente/mensajes', requireClient, portalController.createClientMessage);

router.use(requireAdmin);

router.get('/solicitudes', portalController.listClientRequests);
router.patch('/solicitudes/:idSolicitud/estado', portalController.updateClientRequestStatus);
router.post('/solicitudes/:idSolicitud/cotizar', portalController.createAndSendRequestQuote);
router.post('/solicitudes/:idSolicitud/reintentar-borrador', portalController.reintentarBorrador);

router.get('/cotizaciones', portalController.listEnviosCotizacion);
router.post('/cotizaciones', portalController.createEnvioCotizacion);

router.get('/respuestas', portalController.listRespuestasCotizacion);
router.post('/respuestas', portalController.createRespuestaCotizacion);

router.get('/mensajes', portalController.listMensajes);
router.post('/mensajes', portalController.createMensaje);

router.get('/entregas', portalController.listEntregasInforme);
router.post('/entregas', portalController.createEntregaInforme);

router.get('/resumen', portalController.getResumen);

export default router;
