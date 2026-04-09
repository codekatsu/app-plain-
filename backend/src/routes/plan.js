const express = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate, requireRole } = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

// PUBLIC: Get all active plans
router.get('/', async (req, res) => {
  try {
    const plans = await prisma.plan.findMany({
      where: { active: true },
      orderBy: { price: 'asc' }
    })
    res.json(plans)
  } catch (error) {
    console.error('Error fetching plans:', error)
    res.status(500).json({ message: 'Error fetching plans' })
  }
})

// ADMIN: Create a new plan
router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, description, price, billing } = req.body

    if (!name || price === undefined) {
      return res.status(400).json({ message: 'Name and price are required' })
    }

    const plan = await prisma.plan.create({
      data: { name, description, price, billing: billing || 'MONTHLY' }
    })

    res.status(201).json(plan)
  } catch (error) {
    console.error('Error creating plan:', error)
    res.status(500).json({ message: 'Error creating plan' })
  }
})

// ADMIN: Update a plan
router.put('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, description, price, billing, active } = req.body

    const plan = await prisma.plan.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price }),
        ...(billing !== undefined && { billing }),
        ...(active !== undefined && { active }),
      }
    })

    res.json(plan)
  } catch (error) {
    console.error('Error updating plan:', error)
    res.status(500).json({ message: 'Error updating plan' })
  }
})

module.exports = router
