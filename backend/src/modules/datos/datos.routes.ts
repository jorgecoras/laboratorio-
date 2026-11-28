import { Router } from 'express';
import * as datosController from './datos.controller';
import * as pdfController from './pdf.controller';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';

const router = Router();

// PDFs — verifican token internamente (query param o header)
// DEBEN ir antes del middleware global de autenticación
router.get('/cotizaciones-historicas', pdfController.listarPDFs);
router.get('/cotizaciones-historicas/:anio/:archivo/descargar', pdfController.descargarPDF);
router.get('/cotizaciones-historicas/:anio/:archivo', pdfController.servirPDF);

// Resto de rutas — requieren autenticación admin
router.use(authenticate);
router.use(requireAdmin);

router.get('/fuentes', datosController.listFuentesRecopilacion);
router.post('/fuentes', datosController.createFuenteRecopilacion);

router.get('/lotes', datosController.listLotesRecopilacion);
router.post('/lotes', datosController.createLoteRecopilacion);

router.get('/registros', datosController.listRegistrosRecopilados);
router.post('/registros', datosController.createRegistroRecopilado);

router.get('/documentos', datosController.listDocumentosHistoricos);
router.post('/documentos', datosController.createDocumentoHistorico);

router.get('/resumen', datosController.getResumen);

export default router;
