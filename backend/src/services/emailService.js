import nodemailer from 'nodemailer'
import { settingsDB, logDB } from './database.js'
import { logger } from '../utils/logger.js'

let transporter = null

// Initialize email transporter
export async function initEmailTransporter() {
  const settings = settingsDB.get()
  
  if (settings.smtpHost && settings.smtpUser && settings.smtpPassword) {
    transporter = nodemailer.createTransport({
      host: settings.smtpHost,
      port: settings.smtpPort || 587,
      secure: settings.smtpPort === 465,
      auth: {
        user: settings.smtpUser,
        pass: settings.smtpPassword
      }
    })
    
    // Verify connection
    try {
      await transporter.verify()
      logger.info('Email transporter initialized and verified')
    } catch (error) {
      logger.warn('Email transporter verification failed:', error.message)
    }
  } else {
    logger.warn('Email settings not configured. Using mock mode.')
    transporter = null
  }
}

// Send single email
export async function sendEmail(options) {
  const { to, subject, body, fromName, fromEmail } = options
  
  const settings = settingsDB.get()
  const mailOptions = {
    from: `"${fromName || settings.fromName || 'AutoMailer'}" <${fromEmail || settings.fromEmail || process.env.SMTP_USER}>`,
    to,
    subject,
    html: body
  }
  
  if (!transporter) {
    // Mock mode for development
    logger.info('Mock email sent:', mailOptions)
    return { 
      messageId: `mock-${Date.now()}`,
      ...mailOptions
    }
  }
  
  try {
    const info = await transporter.sendMail(mailOptions)
    logger.info('Email sent successfully:', info.messageId)
    return info
  } catch (error) {
    logger.error('Failed to send email:', error)
    throw error
  }
}

// Send bulk emails
export async function sendBulkEmails({ csvData, templateId, columnMapping }) {
  const settings = settingsDB.get()
  const { templateDB } = await import('./database.js')
  
  let template = null
  if (templateId) {
    template = templateDB.getById(templateId)
  }
  
  const results = {
    success: 0,
    failed: 0,
    total: csvData.length
  }
  
  for (let i = 0; i < csvData.length; i++) {
    const row = csvData[i]
    const to = row[columnMapping.to] || row.email || row.to
    const subject = columnMapping.subject && row[columnMapping.subject] 
      ? row[columnMapping.subject] 
      : template?.subject || ''
    const body = columnMapping.body && row[columnMapping.body]
      ? row[columnMapping.body]
      : template?.body || ''
    
    try {
      await sendEmail({
        to,
        subject,
        body,
        fromName: settings.fromName,
        fromEmail: settings.fromEmail
      })
      
      // Log success
      logDB.create({
        type: 'email',
        target: to,
        status: 'success',
        message: `Subject: ${subject}`
      })
      
      results.success++
    } catch (error) {
      // Log failure
      logDB.create({
        type: 'email',
        target: to,
        status: 'failed',
        message: error.message
      })
      
      results.failed++
    }
    
    // Add delay between emails to avoid rate limiting
    if (i < csvData.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
  }
  
  return results
}

export default {
  initEmailTransporter,
  sendEmail,
  sendBulkEmails
}
