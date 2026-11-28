import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { sendSuccess, sendError } from '../../utils/response';

const BASE_PATH = process.env.COTIZACIONES_PATH ||
  path.join(process.cwd(), '..', 'importaciones_cotizaciones');

const ANIOS_VALIDOS = ['2023', '2024', '2025', '2026'];

// ─── Listar PDFs por año ──────────────────────────────────────────────────────

export const listarPDFs = (_req: Request, res: Response, next: NextFunction): void => {
  try {
    const resultado: Record<string, { archivo: string; formato: string; url_ver: string; url_descargar: string }[]> = {};

    for (const anio of ANIOS_VALIDOS) {
      const carpeta = path.join(BASE_PATH, anio);
      if (!fs.existsSync(carpeta)) continue;

      const archivos = fs.readdirSync(carpeta)
        .filter((f) => f.match(/\.(pdf|docx)$/i))
        .sort()
        .map((archivo) => ({
          archivo,
          formato: archivo.toLowerCase().endsWith('.pdf') ? 'pdf' : 'docx',
          url_ver:        `/api/datos/cotizaciones-historicas/${anio}/${encodeURIComponent(archivo)}`,
          url_descargar:  `/api/datos/cotizaciones-historicas/${anio}/${encodeURIComponent(archivo)}/descargar`,
        }));

      if (archivos.length > 0) resultado[anio] = archivos;
    }

    const total = Object.values(resultado).reduce((s, arr) => s + arr.length, 0);
    sendSuccess(res, { por_anio: resultado, total });
  } catch (err) {
    next(err);
  }
};

// ─── Helpers de ruta ─────────────────────────────────────────────────────────

const resolverRuta = (anio: string, archivo: string): string | null => {
  if (!ANIOS_VALIDOS.includes(anio)) return null;

  // Sanitizar nombre para evitar path traversal
  const nombreLimpio = path.basename(decodeURIComponent(archivo));
  if (!nombreLimpio.match(/\.(pdf|docx)$/i)) return null;

  const ruta = path.join(BASE_PATH, anio, nombreLimpio);
  if (!fs.existsSync(ruta)) return null;

  return ruta;
};

// ─── Verificar token en query param o header ──────────────────────────────────
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';

const verificarToken = (req: Request): boolean => {
  // Intentar desde header Authorization
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    try {
      jwt.verify(authHeader.split(' ')[1], env.JWT_SECRET);
      return true;
    } catch { return false; }
  }
  // Intentar desde query param ?token=...
  const tokenQuery = req.query.token as string;
  if (tokenQuery) {
    try {
      jwt.verify(tokenQuery, env.JWT_SECRET);
      return true;
    } catch { return false; }
  }
  return false;
};

// ─── Abrir PDF en el navegador ────────────────────────────────────────────────

export const servirPDF = (req: Request, res: Response, next: NextFunction): void => {
  try {
    if (!verificarToken(req)) {
      res.status(401).json({ success: false, message: 'Token de acceso requerido.' });
      return;
    }
    const { anio, archivo } = req.params;
    const ruta = resolverRuta(
      Array.isArray(anio) ? anio[0] : anio,
      Array.isArray(archivo) ? archivo[0] : archivo
    );

    if (!ruta) {
      sendError(res, 'Archivo no encontrado.', 404);
      return;
    }

    const ext = path.extname(ruta).toLowerCase();
    const contentType = ext === '.pdf'
      ? 'application/pdf'
      : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(ruta)}"`);
    res.setHeader('Cache-Control', 'private, max-age=3600');

    const stream = fs.createReadStream(ruta);
    stream.on('error', next);
    stream.pipe(res);
  } catch (err) {
    next(err);
  }
};

// ─── Descargar archivo ────────────────────────────────────────────────────────

export const descargarPDF = (req: Request, res: Response, next: NextFunction): void => {
  try {
    if (!verificarToken(req)) {
      res.status(401).json({ success: false, message: 'Token de acceso requerido.' });
      return;
    }
    const { anio, archivo } = req.params;
    const ruta = resolverRuta(
      Array.isArray(anio) ? anio[0] : anio,
      Array.isArray(archivo) ? archivo[0] : archivo
    );

    if (!ruta) {
      sendError(res, 'Archivo no encontrado.', 404);
      return;
    }

    const ext = path.extname(ruta).toLowerCase();
    const contentType = ext === '.pdf'
      ? 'application/pdf'
      : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(ruta)}"`);

    const stream = fs.createReadStream(ruta);
    stream.on('error', next);
    stream.pipe(res);
  } catch (err) {
    next(err);
  }
};
