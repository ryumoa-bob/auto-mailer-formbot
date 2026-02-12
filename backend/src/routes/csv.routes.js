import { Router } from 'express'
import multer from 'multer'
import Papa from 'papaparse'
import { logger } from '../utils/logger.js'

const router = Router()

// Configure multer for file uploads
const storage = multer.memoryStorage()
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }) // 10MB limit

// Parse CSV file
router.post('/parse', upload.single('file'), (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }
    
    const csvText = req.file.buffer.toString('utf-8')
    
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const columns = results.meta.fields || []
        const data = results.data.slice(0, 100) // Limit to 100 rows for preview
        
        res.json({
          columns,
          data,
          totalRows: results.data.length,
          filename: req.file.originalname
        })
      },
      error: (error) => {
        logger.error('CSV parse error:', error)
        res.status(400).json({ error: 'Failed to parse CSV', details: error.message })
      }
    })
  } catch (error) {
    logger.error('CSV processing error:', error)
    res.status(500).json({ error: 'Failed to process CSV' })
  }
})

// Parse CSV from JSON string (for pasted data)
router.post('/parse-text', (req, res, next) => {
  try {
    const { csvText } = req.body
    
    if (!csvText) {
      return res.status(400).json({ error: 'csvText is required' })
    }
    
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const columns = results.meta.fields || []
        const data = results.data.slice(0, 100)
        
        res.json({
          columns,
          data,
          totalRows: results.data.length
        })
      },
      error: (error) => {
        logger.error('CSV parse error:', error)
        res.status(400).json({ error: 'Failed to parse CSV', details: error.message })
      }
    })
  } catch (error) {
    logger.error('CSV processing error:', error)
    res.status(500).json({ error: 'Failed to process CSV' })
  }
})

export default router
