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
import mlRoutes from './modules/ml/ml.routes';
import comercialRoutes from './modules/comercial/comercial.routes';
import inventarioRoutes from './modules/inventario/inventario.routes';
import comprasRoutes from './modules/compras/compras.routes';
import laboratorioRoutes from './modules/laboratorio/laboratorio.routes';
import operacionRoutes from './modules/operacion/operacion.routes';
import portalRoutes from './modules/portal/portal.routes';
import auditoriaRoutes from './modules/auditoria/auditoria.routes';
import reportesRoutes from './modules/reportes/reportes.routes';
import datosRoutes from './modules/datos/datos.routes';
import iaRoutes from './modules/ia/ia.routes';

const app = express();

// ── Seguridad ────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Demasiadas solicitudes, intenta más tarde.' },
  })
);

app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: env.NODE_ENV === 'production' ? 20 : 500,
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
app.use('/api/ml', mlRoutes);
app.use('/api/comercial', comercialRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use('/api/compras', comprasRoutes);
app.use('/api/laboratorio', laboratorioRoutes);
app.use('/api/operacion', operacionRoutes);
app.use('/api/portal', portalRoutes);
app.use('/api/auditoria', auditoriaRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/datos', datosRoutes);
app.use('/api/ia', iaRoutes);

// ── Manejo de errores ─────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Arranque ──────────────────────────────────────────────────────────────────
app.listen(env.PORT, async () => {
  logger.info(`🚀 Servidor corriendo en http://localhost:${env.PORT} [${env.NODE_ENV}]`);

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
