const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate } = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

// PROTECTED: Get current user's subscriptions
router.get('/my', authenticate, async (req, res) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      where: { userId: req.user.id },
      include: { plan: true },
      orderBy: { createdAt: 'desc' }
    })
    res.json(subscriptions)
  } catch (error) {
    console.error('Error fetching subscriptions:', error)
    res.status(500).json({ message: 'Error fetching subscriptions' })
  }
})

// PROTECTED: Subscribe to a plan
router.post('/', authenticate, async (req, res) => {
  try {
    const { planId } = req.body

    if (!planId) {
      return res.status(400).json({ message: 'Plan ID is required' })
    }

    // Verify plan exists and is active
    const plan = await prisma.plan.findUnique({ where: { id: planId } })
    if (!plan || !plan.active) {
      return res.status(404).json({ message: 'Plan not found or inactive' })
    }

    // Check if user already has an active subscription to this plan
    const existing = await prisma.subscription.findFirst({
      where: {
        userId: req.user.id,
        planId,
        status: 'ACTIVE'
      }
    })

    if (existing) {
      return res.status(400).json({ message: 'You already have an active subscription to this plan' })
    }

    const subscription = await prisma.subscription.create({
      data: {
        userId: req.user.id,
        planId,
        status: 'ACTIVE',
      },
      include: { plan: true }
    })

    res.status(201).json(subscription)
  } catch (error) {
    console.error('Error creating subscription:', error)
    res.status(500).json({ message: 'Error creating subscription' })
  }
})

// PROTECTED: Cancel a subscription
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { id: req.params.id }
    })

    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' })
    }

    // Only the subscription owner can cancel
    if (subscription.userId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' })
    }

    const updated = await prisma.subscription.update({
      where: { id: req.params.id },
      data: {
        status: 'CANCELED',
        endDate: new Date()
      },
      include: { plan: true }
    })

    res.json({ message: 'Subscription canceled', subscription: updated })
  } catch (error) {
    console.error('Error canceling subscription:', error)
    res.status(500).json({ message: 'Error canceling subscription' })
  }
})

module.exports = router
