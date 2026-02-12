import { Router } from 'express'
import { templateDB } from '../services/database.js'
import { logger } from '../utils/logger.js'

const router = Router()

// Get all templates
router.get('/', async (req, res, next) => {
  try {
    const templates = templateDB.getAll()
    res.json({ templates })
  } catch (error) {
    logger.error('Get templates error:', error)
    res.status(500).json({ error: 'Failed to get templates' })
  }
})

// Get single template
router.get('/:id', async (req, res, next) => {
  try {
    const template = templateDB.getById(parseInt(req.params.id))
    if (!template) {
      return res.status(404).json({ error: 'Template not found' })
    }
    res.json(template)
  } catch (error) {
    logger.error('Get template error:', error)
    res.status(500).json({ error: 'Failed to get template' })
  }
})

// Create template
router.post('/', async (req, res, next) => {
  try {
    const { name, type, subject, body } = req.body
    
    if (!name || !type) {
      return res.status(400).json({ error: 'name and type are required' })
    }
    
    if (!['email', 'form'].includes(type)) {
      return res.status(400).json({ error: 'type must be email or form' })
    }
    
    const template = templateDB.create({ name, type, subject, body })
    logger.info('Template created:', template.id)
    res.status(201).json(template)
  } catch (error) {
    logger.error('Create template error:', error)
    res.status(500).json({ error: 'Failed to create template' })
  }
})

// Update template
router.put('/:id', async (req, res, next) => {
  try {
    const { name, type, subject, body } = req.body
    const id = parseInt(req.params.id)
    
    const existing = templateDB.getById(id)
    if (!existing) {
      return res.status(404).json({ error: 'Template not found' })
    }
    
    const template = templateDB.update(id, { name, type, subject, body })
    logger.info('Template updated:', id)
    res.json(template)
  } catch (error) {
    logger.error('Update template error:', error)
    res.status(500).json({ error: 'Failed to update template' })
  }
})

// Delete template
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id)
    const existing = templateDB.getById(id)
    
    if (!existing) {
      return res.status(404).json({ error: 'Template not found' })
    }
    
    templateDB.delete(id)
    logger.info('Template deleted:', id)
    res.json({ success: true, message: 'Template deleted' })
  } catch (error) {
    logger.error('Delete template error:', error)
    res.status(500).json({ error: 'Failed to delete template' })
  }
})

export default router
