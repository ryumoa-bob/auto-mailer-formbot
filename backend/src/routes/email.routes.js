import { Router } from 'express'
import emailService from '../services/emailService.js'
import { templateDB, logDB } from '../services/database.js'
import { logger } from '../utils/logger.js'

const router = Router()

// Send single email
router.post('/send', async (req, res, next) => {
  try {
    const { to, subject, body, templateId } = req.body
    
    if (!to || !subject) {
      return res.status(400).json({ error: 'to and subject are required' })
    }
    
    let emailBody = body
    if (templateId) {
      const template = templateDB.getById(templateId)
      if (template) {
        emailBody = body || template.body
      }
    }
    
    const info = await emailService.sendEmail({
      to,
      subject,
      body: emailBody
    })
    
    // Log the email
    logDB.create({
      type: 'email',
      target: to,
      status: 'success',
      message: `Subject: ${subject}`
    })
    
    res.json({ success: true, messageId: info.messageId })
  } catch (error) {
    logger.error('Email send error:', error)
    
    // Log failure
    logDB.create({
      type: 'email',
      target: req.body.to,
      status: 'failed',
      message: error.message
    })
    
    res.status(500).json({ error: 'Failed to send email', details: error.message })
  }
})

// Send bulk emails
router.post('/send-bulk', async (req, res, next) => {
  try {
    const { csvData, templateId, columnMapping } = req.body
    
    if (!csvData || !Array.isArray(csvData)) {
      return res.status(400).json({ error: 'csvData is required' })
    }
    
    if (!columnMapping || !columnMapping.to) {
      return res.status(400).json({ error: 'columnMapping.to is required' })
    }
    
    const results = await emailService.sendBulkEmails({
      csvData,
      templateId,
      columnMapping
    })
    
    res.json({ success: true, ...results })
  } catch (error) {
    logger.error('Bulk email error:', error)
    res.status(500).json({ error: 'Failed to send bulk emails', details: error.message })
  }
})

export default router
