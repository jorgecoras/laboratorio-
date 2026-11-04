import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  const correo = process.env.ADMIN_EMAIL || 'admin@laboratorio.com';
  const contrasena = process.env.ADMIN_PASSWORD || 'Admin123!';

  // Persona base para el admin
  const persona = await prisma.seguridad_Persona.upsert({
    where: { id_persona: 'seed-persona-admin-001' },
    update: {},
    create: { id_persona: 'seed-persona-admin-001' },
  });

  // Admin principal
  const hash = await bcrypt.hash(contrasena, 10);
  const admin = await prisma.seguridad_UsuarioAdmin.upsert({
    where: { correo },
    update: {},
    create: {
      id_persona: persona.id_persona,
      correo,
      contrasena_hash: hash,
      activo: true,
    },
  });

  console.log(`✅ Admin creado: ${admin.correo}`);

  // Tipos de servicio
  const tiposServicio = await Promise.all([
    prisma.comercial_TipoServicio.upsert({
      where: { nombre: 'Análisis de Agua' },
      update: {},
      create: { nombre: 'Análisis de Agua', descripcion: 'Análisis físicoquímico y microbiológico de agua' },
    }),
    prisma.comercial_TipoServicio.upsert({
      where: { nombre: 'Análisis de Suelo' },
      update: {},
      create: { nombre: 'Análisis de Suelo', descripcion: 'Análisis de composición y contaminantes del suelo' },
    }),
    prisma.comercial_TipoServicio.upsert({
      where: { nombre: 'Análisis de Aire' },
      update: {},
      create: { nombre: 'Análisis de Aire', descripcion: 'Monitoreo de calidad del aire y emisiones' },
    }),
  ]);

  console.log(`✅ ${tiposServicio.length} tipos de servicio creados`);

  // Parámetros analíticos base
  const parametros = await Promise.all([
    prisma.laboratorio_ParametroAnalitico.upsert({
      where: { codigo: 'PH-001' },
      update: {},
      create: { codigo: 'PH-001', nombre: 'pH', unidad: 'unidades pH', metodo: 'SM 4500-H+B' },
    }),
    prisma.laboratorio_ParametroAnalitico.upsert({
      where: { codigo: 'DBO-001' },
      update: {},
      create: { codigo: 'DBO-001', nombre: 'DBO5', unidad: 'mg/L', metodo: 'SM 5210B' },
    }),
    prisma.laboratorio_ParametroAnalitico.upsert({
      where: { codigo: 'COD-001' },
      update: {},
      create: { codigo: 'COD-001', nombre: 'DQO', unidad: 'mg/L', metodo: 'SM 5220D' },
    }),
  ]);

  console.log(`✅ ${parametros.length} parámetros analíticos creados`);

  // Almacén principal
  await prisma.inventario_Almacen.upsert({
    where: { id_almacen: 'seed-almacen-001' },
    update: {},
    create: {
      id_almacen: 'seed-almacen-001',
      nombre: 'Almacén Principal',
      ubicacion: 'Planta 1 - Piso 1',
    },
  });

  console.log('✅ Almacén principal creado');
  console.log('🎉 Seed completado exitosamente');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
