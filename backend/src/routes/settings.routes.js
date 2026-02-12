import { Router } from 'express'
import { settingsDB } from '../services/database.js'
import { logger } from '../utils/logger.js'

const router = Router()

// Get all settings
router.get('/', async (req, res, next) => {
  try {
    const settings = settingsDB.get()
    res.json({ settings })
  } catch (error) {
    logger.error('Get settings error:', error)
    res.status(500).json({ error: 'Failed to get settings' })
  }
})

// Update settings
router.put('/', async (req, res, next) => {
  try {
    const settings = req.body
    settingsDB.update(settings)
    logger.info('Settings updated')
    res.json({ success: true, message: 'Settings updated' })
  } catch (error) {
    logger.error('Update settings error:', error)
    res.status(500).json({ error: 'Failed to update settings' })
  }
})

// Get single setting
router.get('/:key', async (req, res, next) => {
  try {
    const value = settingsDB.getValue(req.params.key)
    if (value === undefined) {
      return res.status(404).json({ error: 'Setting not found' })
    }
    res.json({ value })
  } catch (error) {
    logger.error('Get setting error:', error)
    res.status(500).json({ error: 'Failed to get setting' })
  }
})

// Set single setting
router.post('/:key', async (req, res, next) => {
  try {
    const { value } = req.body
    settingsDB.set(req.params.key, value)
    logger.info('Setting set:', req.params.key)
    res.json({ success: true, message: 'Setting updated' })
  } catch (error) {
    logger.error('Set setting error:', error)
    res.status(500).json({ error: 'Failed to set setting' })
  }
})

export default router
