import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Iniciando Seeding...')

  // Limpiar base de datos
  await prisma.decisionHistory.deleteMany()
  await prisma.message.deleteMany()
  await prisma.ticket.deleteMany()
  await prisma.product.deleteMany()
  await prisma.user.deleteMany()

  // Crear usuario Admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@tienda.com',
      password: 'admin', // Simplificado para MVP
      name: 'Administrador Principal',
      role: 'ADMIN'
    }
  })

  // Crear usuario Cliente
  const cliente = await prisma.user.create({
    data: {
      id: 'cl_default_123',
      email: 'cliente@ejemplo.com',
      password: '123',
      name: 'Juan Pérez (Cliente)',
      role: 'CLIENTE'
    }
  })

  // Crear Productos de prueba
  const refri = await prisma.product.create({
    data: {
      name: 'Refrigeradora FrostFree 500L',
      category: 'refrigeradoras',
      brand: 'Samsung',
      // Simular que tiene menos de 1 año (Garantía activa)
      createdAt: new Date() 
    }
  })

  const tele = await prisma.product.create({
    data: {
      name: 'Smart TV OLED 65"',
      category: 'televisores',
      brand: 'LG',
      // Simular que tiene 2 años (Garantía inactiva)
      createdAt: new Date(new Date().setFullYear(new Date().getFullYear() - 2))
    }
  })

  console.log('Seed completado.')
  console.log('Usuarios creados: admin@tienda.com (admin) / cliente@ejemplo.com (123)')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
