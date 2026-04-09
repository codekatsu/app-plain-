const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

// PROTECTED: Get user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        subscriptions: { include: { plan: true } }
      }
    })
    
    if (!user) return res.status(404).json({ message: 'User not found' })

    const { password, ...safeUser } = user
    res.json(safeUser)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile' })
  }
})

// ADMIN: Get all users
router.get('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: { subscriptions: true }
    })
    
    // remove passwords
    const safeUsers = users.map(u => {
      const { password, ...safe } = u
      return safe
    })
    
    res.json(safeUsers)
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users' })
  }
})

// ADMIN: Grant user access to product
router.post('/:id/access', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { productId } = req.body
    const userId = req.params.id

    const access = await prisma.userAccess.upsert({
      where: { userId_productId: { userId, productId } },
      update: {},
      create: {
        userId,
        productId,
        grantedByAdmin: true
      }
    })

    res.json({ message: 'Access granted successfully', access })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Error granting access' })
  }
})

// ADMIN: Revoke user access to product
router.delete('/:id/access/:productId', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { id, productId } = req.params

    await prisma.userAccess.delete({
      where: { userId_productId: { userId: id, productId } }
    })

    res.json({ message: 'Access revoked successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Error revoking access' })
  }
})

module.exports = router
