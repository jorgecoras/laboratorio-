import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('Cliente123!', 10);

  const cliente = await prisma.comercial_Cliente.findFirst({
    where: { razon_social: { contains: 'CIEL' } },
  });

  if (!cliente) {
    console.log('❌ Cliente CIEL no encontrado');
    return;
  }

  const usuario = await prisma.seguridad_UsuarioCliente.upsert({
    where: { correo: 'ciel@laboratorio.com' },
    update: {},
    create: {
      id_cliente: cliente.id_cliente,
      correo: 'ciel@laboratorio.com',
      contrasena_hash: hash,
      activo: true,
    },
  });

  console.log('✅ Usuario cliente creado:');
  console.log('   Correo:     ciel@laboratorio.com');
  console.log('   Contraseña: Cliente123!');
  console.log('   Cliente:   ', cliente.razon_social);
  console.log('   RUC:       ', cliente.ruc);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
