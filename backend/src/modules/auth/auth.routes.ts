import { Router } from 'express';
import * as authController from './auth.controller';
import { authenticate } from '../../middlewares/auth.middleware';

const router = Router();

/**
 * @route  POST /api/auth/login
 * @desc   Login de administrador
 * @access Public
 */
router.post('/login', authController.login);

/**
 * @route  POST /api/auth/refresh
 * @desc   Renovar access token usando refresh token
 * @access Public
 */
router.post('/refresh', authController.refresh);

/**
 * @route  GET /api/auth/me
 * @desc   Obtener datos del usuario autenticado
 * @access Private
 */
router.get('/me', authenticate, authController.me);

export default router;
