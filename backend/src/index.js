import express from 'express'
import cors from 'cors'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import dotenv from 'dotenv'
import cron from 'node-cron'

import emailRoutes from './routes/email.routes.js'
import formRoutes from './routes/form.routes.js'
import logRoutes from './routes/log.routes.js'
import templateRoutes from './routes/template.routes.js'
import settingsRoutes from './routes/settings.routes.js'
import csvRoutes from './routes/csv.routes.js'
import { initDatabase } from './services/database.js'
import { logger } from './utils/logger.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Static files
app.use('/uploads', express.static(join(__dirname, '../uploads')))

// API Routes
app.use('/api/email', emailRoutes)
app.use('/api/form', formRoutes)
app.use('/api/logs', logRoutes)
app.use('/api/templates', templateRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/csv', csvRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err)
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  })
})

// Start server
const startServer = async () => {
  try {
    // Initialize database
    await initDatabase()
    logger.info('Database initialized successfully')

    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`)
      logger.info(`API available at http://localhost:${PORT}/api`)
    })
  } catch (error) {
    logger.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()

export default app
