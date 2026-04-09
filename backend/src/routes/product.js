const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

// PUBLIC: Get all active products
router.get('/', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: { active: true }
    })
    res.json(products)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products' })
  }
})

// PROTECTED: Get user's accessed products
router.get('/my-products', authenticate, async (req, res) => {
  try {
    // A user can access a product if:
    // 1. They have an active subscription to a plan that includes it (for simplicity, we assume Pro/Premium give access to all or map manually, but let's just query direct UserAccess for now)
    // Actually, let's just query UserAccess table for explicit product grants, and also inject logic if they have an active Premium plan.
    
    // Simplification for the example: 
    // We will just fetch `UserAccess` rows for this user.
    const accessRecords = await prisma.userAccess.findMany({
      where: { userId: req.user.id },
      include: { product: true }
    })

    const myProducts = accessRecords.map(a => a.product)
    res.json(myProducts)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user products' })
  }
})

// ADMIN: Create a new product
router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, description, slug, price } = req.body
    
    const product = await prisma.product.create({
      data: { name, description, slug, price }
    })
    
    res.status(201).json(product)
  } catch (error) {
    res.status(500).json({ message: 'Error creating product' })
  }
})

module.exports = router
