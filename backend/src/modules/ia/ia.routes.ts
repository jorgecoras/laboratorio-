import { Router } from 'express';
import * as iaController from './ia.controller';

const router = Router();

// Rutas públicas — accesibles para clientes sin autenticación admin
// (el portal del cliente ya valida con su propio token)

/**
 * @route POST /api/ia/sugerir
 * @desc  Sugerencias de descripción mientras el cliente escribe
 */
router.post('/sugerir', iaController.sugerir);

/**
 * @route POST /api/ia/mejorar
 * @desc  Mejora la descripción escrita por el cliente
 */
router.post('/mejorar', iaController.mejorar);

/**
 * @route POST /api/ia/chat
 * @desc  Chat con el asistente virtual de ROCAP
 */
router.post('/chat', iaController.chat);

export default router;
