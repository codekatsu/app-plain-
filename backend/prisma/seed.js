const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcrypt')

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create Admin User
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@saas.com' },
    update: {},
    create: {
      email: 'admin@saas.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
    },
  })
  console.log('Admin user created:', admin.email)

  // Create Standard User
  const userPassword = await bcrypt.hash('user123', 10)
  const user = await prisma.user.upsert({
    where: { email: 'user@saas.com' },
    update: {},
    create: {
      email: 'user@saas.com',
      name: 'Test User',
      password: userPassword,
      role: 'USER',
    },
  })
  console.log('Test user created:', user.email)

  // Create Plans
  const plans = [
    { name: 'Basic', description: 'Access to 1 product', price: 9.99, billing: 'MONTHLY' },
    { name: 'Pro', description: 'Access to 3 products', price: 29.99, billing: 'MONTHLY' },
    { name: 'Premium', description: 'Access to all products', price: 49.99, billing: 'MONTHLY' },
  ]
  
  for (const plan of plans) {
    await prisma.plan.create({ data: plan })
  }
  console.log('Plans created.')

  // Create 4 Placeholder Products
  const products = [
    { name: 'Alpha Suite', description: 'The core starter tools for your business.', slug: 'alpha-suite', price: 10.0 },
    { name: 'Beta Analytics', description: 'Advanced metrics and analytics tracking.', slug: 'beta-analytics', price: 15.0 },
    { name: 'Gamma Automation', description: 'Automate your daily boring tasks easily.', slug: 'gamma-automation', price: 20.0 },
    { name: 'Delta Nexus', description: 'The ultimate enterprise connectivity suite.', slug: 'delta-nexus', price: null }, // Only available via subscription
  ]

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    })
  }
  console.log('Products created.')

  console.log('Seeding complete.')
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
