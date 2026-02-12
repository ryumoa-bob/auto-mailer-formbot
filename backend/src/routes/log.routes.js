import { Router } from 'express'
import { logDB } from '../services/database.js'
import { logger } from '../utils/logger.js'

const router = Router()

// Get all logs
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, type, search } = req.query
    const result = logDB.getAll({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      type,
      search
    })
    res.json(result)
  } catch (error) {
    logger.error('Get logs error:', error)
    res.status(500).json({ error: 'Failed to get logs' })
  }
})

// Get single log
router.get('/:id', async (req, res, next) => {
  try {
    const log = logDB.getAll({ search: req.params.id })
    if (log.logs.length === 0) {
      return res.status(404).json({ error: 'Log not found' })
    }
    res.json(log.logs[0])
  } catch (error) {
    logger.error('Get log error:', error)
    res.status(500).json({ error: 'Failed to get log' })
  }
})

// Clear all logs
router.delete('/', async (req, res, next) => {
  try {
    logDB.clear()
    res.json({ success: true, message: 'All logs cleared' })
  } catch (error) {
    logger.error('Clear logs error:', error)
    res.status(500).json({ error: 'Failed to clear logs' })
  }
})

// Export logs
router.get('/export', async (req, res, next) => {
  try {
    const { status, type } = req.query
    const logs = logDB.export({ status, type })
    
    // Convert to CSV
    const headers = ['ID', 'Type', 'Target', 'Status', 'Message', 'Created At']
    const csvRows = [headers.join(',')]
    
    logs.forEach(log => {
      const row = [
        log.id,
        log.type,
        `"${log.target}"`,
        log.status,
        `"${log.message || ''}"`,
        log.created_at
      ]
      csvRows.push(row.join(','))
    })
    
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename=logs-${Date.now()}.csv`)
    res.send(csvRows.join('\n'))
  } catch (error) {
    logger.error('Export logs error:', error)
    res.status(500).json({ error: 'Failed to export logs' })
  }
})

export default router
