import { Router } from 'express'
import formService from '../services/formService.js'
import { logDB } from '../services/database.js'
import { logger } from '../utils/logger.js'

const router = Router()

// Get form fields
router.get('/fields', async (req, res, next) => {
  try {
    const { url } = req.query
    
    if (!url) {
      return res.status(400).json({ error: 'url is required' })
    }
    
    const result = await formService.getFormFields(url)
    res.json(result)
  } catch (error) {
    logger.error('Get form fields error:', error)
    res.status(500).json({ error: 'Failed to get form fields', details: error.message })
  }
})

// Test form submission
router.post('/test', async (req, res, next) => {
  try {
    const { url, fields } = req.body
    
    if (!url) {
      return res.status(400).json({ error: 'url is required' })
    }
    
    const result = await formService.submitForm({ url, fields })
    res.json(result)
  } catch (error) {
    logger.error('Form test error:', error)
    res.status(500).json({ error: 'Failed to test form', details: error.message })
  }
})

// Submit single form
router.post('/submit', async (req, res, next) => {
  try {
    const { url, fields, options } = req.body
    
    if (!url || !fields) {
      return res.status(400).json({ error: 'url and fields are required' })
    }
    
    const result = await formService.submitForm({ url, fields, options })
    
    // Log
    logDB.create({
      type: 'form',
      target: url,
      status: 'success',
      message: 'Form submitted'
    })
    
    res.json({ success: true, ...result })
  } catch (error) {
    logger.error('Form submit error:', error)
    
    // Log failure
    logDB.create({
      type: 'form',
      target: req.body.url,
      status: 'failed',
      message: error.message
    })
    
    res.status(500).json({ error: 'Failed to submit form', details: error.message })
  }
})

// Submit bulk forms
router.post('/submit-bulk', async (req, res, next) => {
  try {
    const { url, csvData, columnMapping, options } = req.body
    
    if (!url || !csvData || !Array.isArray(csvData)) {
      return res.status(400).json({ error: 'url and csvData are required' })
    }
    
    const results = await formService.submitBulkForms({
      url,
      csvData,
      columnMapping,
      options
    })
    
    res.json({ success: true, ...results })
  } catch (error) {
    logger.error('Bulk form submit error:', error)
    res.status(500).json({ error: 'Failed to submit bulk forms', details: error.message })
  }
})

export default router
