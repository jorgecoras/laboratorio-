import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { env } from './config/env';
import logger from './utils/logger';
import { errorHandler, notFound } from './middlewares/errorHandler';

// Rutas
import authRoutes from './modules/auth/auth.routes';

const app = express();
// ── Seguridad ────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

// Rate limiting global
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Demasiadas solicitudes, intenta más tarde.' },
  })
);

// Rate limiting estricto para auth
app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { success: false, message: 'Demasiados intentos de autenticación.' },
  })
);

// ── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Logging HTTP ─────────────────────────────────────────────────────────────
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'OK', timestamp: new Date().toISOString() });
});

// ── Rutas API ─────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);

// ── Manejo de errores ─────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Arranque ──────────────────────────────────────────────────────────────────
app.listen(env.PORT, async () => {
  logger.info(`🚀 Servidor corriendo en http://localhost:${env.PORT} [${env.NODE_ENV}]`);

  // Seed automático solo si se activa explícitamente (ej: primer deploy en Railway)
  if (process.env.SEED_ON_START === 'true') {
    try {
      logger.info('🌱 Ejecutando seed automático...');
      const { execSync } = await import('child_process');
      execSync('node -e "require(\'ts-node\').register(); require(\'./prisma/seed.ts\')"', {
        stdio: 'inherit',
        cwd: process.cwd(),
      });
      logger.info('✅ Seed completado');
    } catch (e) {
      logger.error('❌ Error en seed automático', e);
    }
  }
});

export default app;
