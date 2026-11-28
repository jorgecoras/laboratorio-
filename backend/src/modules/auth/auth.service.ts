import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../config/prisma';
import { env } from '../../config/env';
import { JwtPayload } from '../../middlewares/auth.middleware';

export interface LoginDto {
  correo: string;
  contrasena: string;
  ip?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user:
    | { tipo: 'admin'; id_admin: string; correo: string }
    | { tipo: 'cliente'; id_usuario_cliente: string; id_cliente: string; correo: string; razon_social: string };
}

const signAccess = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions);

const signRefresh = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string =>
  jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions);

export const login = async (dto: LoginDto): Promise<AuthResponse> => {
  const admin = await prisma.seguridad_UsuarioAdmin.findUnique({
    where: { correo: dto.correo },
  });

  if (admin) {
    const exitoso = admin.activo && await bcrypt.compare(dto.contrasena, admin.contrasena_hash);
    await prisma.seguridad_IntentoAcceso.create({
      data: { id_admin: admin.id_admin, correo: dto.correo, exitoso, ip: dto.ip },
    });

    if (!exitoso) {
      throw Object.assign(new Error('Credenciales inválidas.'), { statusCode: 401 });
    }

    const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
      sub: admin.id_admin,
      correo: admin.correo,
      tipo: 'admin',
    };
    return {
      accessToken: signAccess(payload),
      refreshToken: signRefresh(payload),
      user: { tipo: 'admin', id_admin: admin.id_admin, correo: admin.correo },
    };
  }

  const clienteUsuario = await prisma.seguridad_UsuarioCliente.findUnique({
    where: { correo: dto.correo },
    include: { cliente: { select: { id_cliente: true, razon_social: true, activo: true } } },
  });
  const clienteValido = !!(
    clienteUsuario?.activo &&
    clienteUsuario.cliente.activo &&
    await bcrypt.compare(dto.contrasena, clienteUsuario.contrasena_hash)
  );

  if (!clienteUsuario || !clienteValido) {
    throw Object.assign(new Error('Credenciales inválidas.'), { statusCode: 401 });
  }

  const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
    sub: clienteUsuario.id_usuario_cliente,
    correo: clienteUsuario.correo,
    tipo: 'cliente',
    id_cliente: clienteUsuario.id_cliente,
  };
  return {
    accessToken: signAccess(payload),
    refreshToken: signRefresh(payload),
    user: {
      tipo: 'cliente',
      id_usuario_cliente: clienteUsuario.id_usuario_cliente,
      id_cliente: clienteUsuario.id_cliente,
      correo: clienteUsuario.correo,
      razon_social: clienteUsuario.cliente.razon_social,
    },
  };
};

export const refreshToken = async (refreshToken: string): Promise<{ accessToken: string }> => {
  try {
    const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as JwtPayload;

    if (payload.tipo === 'admin') {
      const admin = await prisma.seguridad_UsuarioAdmin.findUnique({ where: { id_admin: payload.sub } });
      if (!admin || !admin.activo) throw Object.assign(new Error('Usuario no válido.'), { statusCode: 401 });
      const nextPayload: Omit<JwtPayload, 'iat' | 'exp'> = {
        sub: admin.id_admin,
        correo: admin.correo,
        tipo: 'admin',
      };
      return { accessToken: signAccess(nextPayload) };
    }

    if (payload.tipo === 'cliente') {
      const cliente = await prisma.seguridad_UsuarioCliente.findUnique({
        where: { id_usuario_cliente: payload.sub },
        include: { cliente: { select: { activo: true } } },
      });
      if (!cliente || !cliente.activo || !cliente.cliente.activo) {
        throw Object.assign(new Error('Usuario no válido.'), { statusCode: 401 });
      }
      const nextPayload: Omit<JwtPayload, 'iat' | 'exp'> = {
        sub: cliente.id_usuario_cliente,
        correo: cliente.correo,
        tipo: 'cliente',
        id_cliente: cliente.id_cliente,
      };
      return { accessToken: signAccess(nextPayload) };
    }

    throw Object.assign(new Error('Tipo de usuario no válido.'), { statusCode: 401 });
  } catch {
    throw Object.assign(new Error('Refresh token inválido o expirado.'), { statusCode: 401 });
  }
};

export const getMe = async (payload: JwtPayload) => {
  if (payload.tipo === 'admin') {
    const admin = await prisma.seguridad_UsuarioAdmin.findUnique({
      where: { id_admin: payload.sub },
      select: { id_admin: true, correo: true, activo: true, creado_en: true },
    });
    if (!admin || !admin.activo) throw Object.assign(new Error('Usuario no encontrado.'), { statusCode: 404 });
    return { ...admin, tipo: 'admin' as const };
  }

  if (payload.tipo === 'cliente') {
    const cliente = await prisma.seguridad_UsuarioCliente.findUnique({
      where: { id_usuario_cliente: payload.sub },
      select: {
        id_usuario_cliente: true,
        id_cliente: true,
        correo: true,
        activo: true,
        creado_en: true,
        cliente: { select: { razon_social: true, activo: true } },
      },
    });
    if (!cliente || !cliente.activo || !cliente.cliente.activo) {
      throw Object.assign(new Error('Usuario no encontrado.'), { statusCode: 404 });
    }
    return { ...cliente, tipo: 'cliente' as const };
  }

  throw Object.assign(new Error('Usuario no encontrado.'), { statusCode: 404 });
};
