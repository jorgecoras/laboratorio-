import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../config/prisma';
import { env } from '../../config/env';
import { JwtPayload } from '../../middlewares/auth.middleware';

// ─── Autoregistro del cliente ─────────────────────────────────────────────────

export interface RegisterClienteDto {
  razon_social: string;
  correo: string;
  contrasena: string;
  ruc?: string;
  telefono?: string;
}

export const registerCliente = async (dto: RegisterClienteDto) => {
  // Verificar si ya existe un usuario con ese correo
  const existeUsuario = await prisma.seguridad_UsuarioCliente.findUnique({
    where: { correo: dto.correo },
  });
  if (existeUsuario) {
    throw Object.assign(new Error('Ya existe una cuenta con ese correo.'), { statusCode: 409 });
  }

  // Verificar RUC duplicado si se proporciona
  if (dto.ruc) {
    const existeRuc = await prisma.comercial_Cliente.findUnique({ where: { ruc: dto.ruc } });
    if (existeRuc) {
      throw Object.assign(new Error('Ya existe un cliente registrado con ese RUC.'), { statusCode: 409 });
    }
  }

  const hash = await bcrypt.hash(dto.contrasena, 10);

  // Crear cliente + usuario en transacción
  return prisma.$transaction(async (tx) => {
    const cliente = await tx.comercial_Cliente.create({
      data: {
        razon_social: dto.razon_social.trim(),
        correo: dto.correo.trim().toLowerCase(),
        ruc: dto.ruc?.trim() || null,
        telefono: dto.telefono?.trim() || null,
      },
    });

    const usuario = await tx.seguridad_UsuarioCliente.create({
      data: {
        id_cliente: cliente.id_cliente,
        correo: dto.correo.trim().toLowerCase(),
        contrasena_hash: hash,
        activo: true,
      },
    });

    return {
      usuario: { id_usuario_cliente: usuario.id_usuario_cliente, correo: usuario.correo },
      cliente: { id_cliente: cliente.id_cliente, razon_social: cliente.razon_social },
    };
  });
};

// ─── Login del cliente ────────────────────────────────────────────────────────

export interface LoginClienteDto {
  correo: string;
  contrasena: string;
}

const signClientToken = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions);

const signClientRefresh = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string =>
  jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions);

export const loginCliente = async (dto: LoginClienteDto) => {
  const usuario = await prisma.seguridad_UsuarioCliente.findUnique({
    where: { correo: dto.correo.toLowerCase() },
    include: { cliente: { select: { id_cliente: true, razon_social: true } } },
  });

  if (!usuario || !usuario.activo || !(await bcrypt.compare(dto.contrasena, usuario.contrasena_hash))) {
    throw Object.assign(new Error('Credenciales inválidas.'), { statusCode: 401 });
  }

  const jwtPayload: Omit<JwtPayload, 'iat' | 'exp'> = {
    sub:        usuario.id_usuario_cliente,
    correo:     usuario.correo,
    tipo:       'cliente',
    id_cliente: usuario.cliente.id_cliente,
  };

  return {
    accessToken:  signClientToken(jwtPayload),
    refreshToken: signClientRefresh(jwtPayload),
    usuario: {
      id_usuario_cliente: usuario.id_usuario_cliente,
      correo:             usuario.correo,
      cliente:            usuario.cliente,
    },
  };
};

// ─── Admin crea usuario para cliente existente ────────────────────────────────

export interface CrearUsuarioClienteDto {
  id_cliente: string;
  correo: string;
  contrasena: string;
}

export const crearUsuarioCliente = async (dto: CrearUsuarioClienteDto) => {
  const cliente = await prisma.comercial_Cliente.findUnique({ where: { id_cliente: dto.id_cliente } });
  if (!cliente) throw Object.assign(new Error('Cliente no encontrado.'), { statusCode: 404 });

  const existe = await prisma.seguridad_UsuarioCliente.findUnique({ where: { correo: dto.correo } });
  if (existe) throw Object.assign(new Error('Ya existe un usuario con ese correo.'), { statusCode: 409 });

  const hash = await bcrypt.hash(dto.contrasena, 10);

  const usuario = await prisma.seguridad_UsuarioCliente.create({
    data: {
      id_cliente:      dto.id_cliente,
      correo:          dto.correo.trim().toLowerCase(),
      contrasena_hash: hash,
      activo:          true,
    },
  });

  return {
    id_usuario_cliente: usuario.id_usuario_cliente,
    correo:             usuario.correo,
    cliente:            { id_cliente: cliente.id_cliente, razon_social: cliente.razon_social },
  };
};
