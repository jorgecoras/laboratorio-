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
  admin: {
    id_admin: string;
    correo: string;
  };
}

const signAccess = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions);

const signRefresh = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string =>
  jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions);

export const loginAdmin = async (dto: LoginDto): Promise<AuthResponse> => {
  const admin = await prisma.seguridad_UsuarioAdmin.findUnique({
    where: { correo: dto.correo },
  });

  const exitoso = !!(admin && admin.activo && (await bcrypt.compare(dto.contrasena, admin.contrasena_hash)));

  // Registrar intento de acceso
  await prisma.seguridad_IntentoAcceso.create({
    data: {
      id_admin: admin?.id_admin,
      correo: dto.correo,
      exitoso,
      ip: dto.ip,
    },
  });

  if (!exitoso) {
    throw Object.assign(new Error('Credenciales inválidas.'), { statusCode: 401 });
  }

  const jwtPayload: Omit<JwtPayload, 'iat' | 'exp'> = {
    sub: admin!.id_admin,
    correo: admin!.correo,
    tipo: 'admin',
  };

  return {
    accessToken: signAccess(jwtPayload),
    refreshToken: signRefresh(jwtPayload),
    admin: { id_admin: admin!.id_admin, correo: admin!.correo },
  };
};

export const refreshTokenAdmin = async (refreshToken: string): Promise<{ accessToken: string }> => {
  try {
    const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as JwtPayload;

    const admin = await prisma.seguridad_UsuarioAdmin.findUnique({
      where: { id_admin: payload.sub },
    });

    if (!admin || !admin.activo) {
      throw Object.assign(new Error('Usuario no válido.'), { statusCode: 401 });
    }

    const newPayload: Omit<JwtPayload, 'iat' | 'exp'> = {
      sub: admin.id_admin,
      correo: admin.correo,
      tipo: 'admin',
    };

    return { accessToken: signAccess(newPayload) };
  } catch {
    throw Object.assign(new Error('Refresh token inválido o expirado.'), { statusCode: 401 });
  }
};

export const getMe = async (id_admin: string) => {
  const admin = await prisma.seguridad_UsuarioAdmin.findUnique({
    where: { id_admin },
    select: {
      id_admin: true,
      correo: true,
      activo: true,
      creado_en: true,
      persona: { select: { id_persona: true } },
    },
  });

  if (!admin) throw Object.assign(new Error('Usuario no encontrado.'), { statusCode: 404 });
  return admin;
};
