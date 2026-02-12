import puppeteer from 'puppeteer-core'
import { logDB } from './database.js'
import { logger } from '../utils/logger.js'

let browser = null

// Initialize browser
export async function initBrowser() {
  const settings = (await import('./database.js')).settingsDB.get()
  
  // Try to find Chrome executable
  const chromePaths = [
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    process.env.CHROME_PATH,
    '/opt/google/chrome/chrome'
  ].filter(Boolean)
  
  const executablePath = chromePaths[0]
  
  browser = await puppeteer.launch({
    headless: settings.headless !== false,
    executablePath,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--window-size=1920,1080'
    ]
  })
  
  logger.info('Browser initialized')
  return browser
}

// Get browser instance
export async function getBrowser() {
  if (!browser || !browser.isConnected()) {
    await initBrowser()
  }
  return browser
}

// Close browser
export async function closeBrowser() {
  if (browser) {
    await browser.close()
    browser = null
    logger.info('Browser closed')
  }
}

// Get form fields from a URL
export async function getFormFields(url) {
  const page = await getPage()
  
  try {
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 })
    
    // Find all form inputs
    const fields = await page.$$eval('input, textarea, select', elements => {
      return elements.map(el => {
        const rect = el.getBoundingClientRect()
        return {
          name: el.name || el.id || '',
          id: el.id || '',
          type: el.type || 'text',
          tagName: el.tagName.toLowerCase(),
          label: getLabel(el),
          placeholder: el.placeholder || '',
          required: el.required || false,
          visible: rect.width > 0 && rect.height > 0
        }
      })
    })
    
    // Filter out hidden fields and duplicates
    const uniqueFields = fields.filter((field, index, self) => 
      index === self.findIndex(f => f.name === field.name && f.type === field.type)
    )
    
    logger.info(`Found ${uniqueFields.length} form fields`)
    
    return { fields: uniqueFields }
  } catch (error) {
    logger.error('Failed to get form fields:', error)
    throw error
  }
}

// Helper function to get label for an element
function getLabel(element) {
  // Try to find associated label
  const id = element.id
  if (id) {
    const label = document.querySelector(`label[for="${id}"]`)
    if (label) return label.textContent.trim()
  }
  
  // Try to find parent label
  if (element.closest('label')) {
    return element.closest('label').textContent.trim()
  }
  
  // Try aria-label
  if (element.getAttribute('aria-label')) {
    return element.getAttribute('aria-label')
  }
  
  // Try name as fallback
  return element.name || ''
}

// Submit form
export async function submitForm({ url, fields, options = {} }) {
  const page = await getPage()
  const { humanDelay = true, minDelay = 2000, maxDelay = 5000 } = options
  
  try {
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 })
    
    // Fill in fields
    for (const [name, value] of Object.entries(fields)) {
      const field = await page.$(`[name="${name}"]`)
      if (field) {
        const tagName = await field.evaluate(el => el.tagName.toLowerCase())
        
        if (tagName === 'select') {
          await page.select(`[name="${name}"]`, value)
        } else if (tagName === 'input' && (field.type === 'checkbox' || field.type === 'radio')) {
          if (value === 'true' || value === true) {
            if (!(await field.evaluate(el => el.checked))) {
              await field.click()
            }
          }
        } else {
          await field.evaluate(el => el.value = '')
          await field.type(value, { delay: humanDelay ? Math.random() * 100 : 0 })
        }
        
        // Random delay between fields
        if (humanDelay) {
          await new Promise(resolve => 
            setTimeout(resolve, Math.random() * (maxDelay - minDelay) + minDelay)
          )
        }
      }
    }
    
    // Find and click submit button
    const submitButton = await page.$('button[type="submit"], input[type="submit"], .submit, #submit')
    if (submitButton) {
      await submitButton.click()
      await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 }).catch(() => {})
    }
    
    return { success: true, message: 'Form submitted successfully' }
  } catch (error) {
    logger.error('Form submission failed:', error)
    throw error
  }
}

// Get a new page from browser
async function getPage() {
  const b = await getBrowser()
  const page = await b.newPage()
  
  // Set viewport
  await page.setViewport({ width: 1920, height: 1080 })
  
  // Set user agent
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
  
  return page
}

// Bulk form submission
export async function submitBulkForms({ url, csvData, columnMapping, options }) {
  const results = {
    success: 0,
    failed: 0,
    total: csvData.length,
    processed: 0
  }
  
  for (let i = 0; i < csvData.length; i++) {
    const row = csvData[i]
    
    // Map CSV fields
    const fields = {}
    for (const [csvCol, formField] of Object.entries(columnMapping)) {
      if (row[csvCol]) {
        fields[formField] = row[csvCol]
      }
    }
    
    try {
      await submitForm({ url, fields, options })
      
      logDB.create({
        type: 'form',
        target: url,
        status: 'success',
        message: `Row ${i + 1}: ${JSON.stringify(fields)}`
      })
      
      results.success++
    } catch (error) {
      logDB.create({
        type: 'form',
        target: url,
        status: 'failed',
        message: `Row ${i + 1}: ${error.message}`
      })
      
      results.failed++
    }
    
    results.processed++
    
    // Random delay between submissions
    if (i < csvData.length - 1) {
      const delay = Math.random() * (options.maxDelay - options.minDelay) + options.minDelay
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  
  return results
}

export default {
  initBrowser,
  getBrowser,
  closeBrowser,
  getFormFields,
  submitForm,
  submitBulkForms
}
