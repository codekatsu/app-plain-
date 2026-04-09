require('dotenv').config()
const express = require('express')
const cors = require('cors')

const authRoutes = require('./src/routes/auth')
const userRoutes = require('./src/routes/user')
const productRoutes = require('./src/routes/product')
const planRoutes = require('./src/routes/plan')
const subscriptionRoutes = require('./src/routes/subscription')
const adminRoutes = require('./src/routes/admin')

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/products', productRoutes)
app.use('/api/plans', planRoutes)
app.use('/api/subscriptions', subscriptionRoutes)
app.use('/api/admin', adminRoutes)

// Healthcheck
app.get('/health', (req, res) => res.send('OK'))

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`)
})
