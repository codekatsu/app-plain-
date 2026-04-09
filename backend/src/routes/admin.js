const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

// ADMIN: Get dashboard stats
router.get('/stats', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const [
      totalUsers,
      totalProducts,
      totalPlans,
      activeSubscriptions,
      allSubscriptions
    ] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.plan.count({ where: { active: true } }),
      prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      prisma.subscription.findMany({
        where: { status: 'ACTIVE' },
        include: { plan: true }
      })
    ])

    // Calculate monthly recurring revenue from active subscriptions
    const monthlyRevenue = allSubscriptions.reduce((sum, sub) => {
      if (sub.plan.billing === 'YEARLY') {
        return sum + (sub.plan.price / 12)
      }
      return sum + sub.plan.price
    }, 0)

    res.json({
      totalUsers,
      totalProducts,
      totalPlans,
      activeSubscriptions,
      monthlyRevenue: Math.round(monthlyRevenue * 100) / 100
    })
  } catch (error) {
    console.error('Error fetching admin stats:', error)
    res.status(500).json({ message: 'Error fetching stats' })
  }
})

module.exports = router
