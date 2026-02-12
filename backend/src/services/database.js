import initSqlJs from 'sql.js'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const dbPath = process.env.DATABASE_PATH || join(__dirname, '../../database/automation.db')

// Ensure database directory exists
const dbDir = dirname(dbPath)
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true })
}

let db = null

// Initialize database
export async function initDatabase() {
  const SQL = await initSqlJs()
  
  // Load existing database or create new one
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath)
    db = new SQL.Database(fileBuffer)
  } else {
    db = new SQL.Database()
  }
  
  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('email', 'form')),
      subject TEXT,
      body TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)
  
  db.run(`
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('email', 'form')),
      target TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('success', 'failed')),
      message TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)
  
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      value TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)
  
  db.run(`
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      config TEXT NOT NULL,
      schedule TEXT,
      last_run DATETIME,
      next_run DATETIME,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)
  
  // Create indexes
  try {
    db.run('CREATE INDEX IF NOT EXISTS idx_logs_created_at ON logs(created_at)')
    db.run('CREATE INDEX IF NOT EXISTS idx_logs_type ON logs(type)')
    db.run('CREATE INDEX IF NOT EXISTS idx_logs_status ON logs(status)')
  } catch (e) {
    // Indexes might already exist
  }
  
  // Save to file
  saveDatabase()
  
  return db
}

// Save database to file
function saveDatabase() {
  if (db) {
    const data = db.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(dbPath, buffer)
  }
}

// Helper to run query
function runQuery(sql, params = []) {
  try {
    db.run(sql, params)
    saveDatabase()
    return { success: true }
  } catch (error) {
    console.error('Query error:', error)
    return { success: false, error: error.message }
  }
}

// Helper to get single row
function getOne(sql, params = []) {
  try {
    const stmt = db.prepare(sql)
    stmt.bind(params)
    if (stmt.step()) {
      const row = stmt.getAsObject()
      stmt.free()
      return row
    }
    stmt.free()
    return null
  } catch (error) {
    console.error('Query error:', error)
    return null
  }
}

// Helper to get all rows
function getAll(sql, params = []) {
  try {
    const stmt = db.prepare(sql)
    stmt.bind(params)
    const results = []
    while (stmt.step()) {
      results.push(stmt.getAsObject())
    }
    stmt.free()
    return results
  } catch (error) {
    console.error('Query error:', error)
    return []
  }
}

// Template operations
export const templateDB = {
  getAll: () => {
    return getAll('SELECT * FROM templates ORDER BY updated_at DESC')
  },
  
  getById: (id) => {
    return getOne('SELECT * FROM templates WHERE id = ?', [id])
  },
  
  create: (template) => {
    const result = runQuery(
      'INSERT INTO templates (name, type, subject, body) VALUES (?, ?, ?, ?)',
      [template.name, template.type, template.subject || '', template.body || '']
    )
    if (result.success) {
      const all = getOne('SELECT * FROM templates WHERE id = (SELECT MAX(id) FROM templates)')
      return all
    }
    return null
  },
  
  update: (id, template) => {
    runQuery(
      'UPDATE templates SET name = ?, type = ?, subject = ?, body = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [template.name, template.type, template.subject || '', template.body || '', id]
    )
    return templateDB.getById(id)
  },
  
  delete: (id) => {
    return runQuery('DELETE FROM templates WHERE id = ?', [id])
  }
}

// Log operations
export const logDB = {
  getAll: (options = {}) => {
    const { page = 1, limit = 20, status, type, search } = options
    const offset = (page - 1) * limit
    
    let query = 'SELECT * FROM logs WHERE 1=1'
    const params = []
    
    if (status) {
      query += ' AND status = ?'
      params.push(status)
    }
    
    if (type) {
      query += ' AND type = ?'
      params.push(type)
    }
    
    if (search) {
      query += ' AND (target LIKE ? OR message LIKE ?)'
      params.push(`%${search}%`, `%${search}%`)
    }
    
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
    params.push(limit, offset)
    
    const logs = getAll(query, params)
    
    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM logs WHERE 1=1'
    const countParams = []
    
    if (status) {
      countQuery += ' AND status = ?'
      countParams.push(status)
    }
    
    if (type) {
      countQuery += ' AND type = ?'
      countParams.push(type)
    }
    
    if (search) {
      countQuery += ' AND (target LIKE ? OR message LIKE ?)'
      countParams.push(`%${search}%`, `%${search}%`)
    }
    
    const totalRow = getOne(countQuery, countParams)
    const total = totalRow ? totalRow.total : 0
    
    return { logs, total, page, limit }
  },
  
  create: (log) => {
    const result = runQuery(
      'INSERT INTO logs (type, target, status, message) VALUES (?, ?, ?, ?)',
      [log.type, log.target, log.status, log.message || '']
    )
    if (result.success) {
      const all = getOne('SELECT * FROM logs WHERE id = (SELECT MAX(id) FROM logs)')
      return all
    }
    return null
  },
  
  clear: () => {
    return runQuery('DELETE FROM logs')
  },
  
  export: (options = {}) => {
    let query = 'SELECT * FROM logs WHERE 1=1'
    const params = []
    
    if (options.status) {
      query += ' AND status = ?'
      params.push(options.status)
    }
    
    if (options.type) {
      query += ' AND type = ?'
      params.push(options.type)
    }
    
    query += ' ORDER BY created_at DESC'
    
    return getAll(query, params)
  }
}

// Settings operations
export const settingsDB = {
  get: () => {
    const settings = {}
    const rows = getAll('SELECT key, value FROM settings')
    rows.forEach(row => {
      try {
        settings[row.key] = JSON.parse(row.value)
      } catch {
        settings[row.key] = row.value
      }
    })
    return settings
  },
  
  getValue: (key) => {
    const row = getOne('SELECT value FROM settings WHERE key = ?', [key])
    if (!row) return null
    try {
      return JSON.parse(row.value)
    } catch {
      return row.value
    }
  },
  
  set: (key, value) => {
    runQuery(
      'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = CURRENT_TIMESTAMP',
      [key, JSON.stringify(value), JSON.stringify(value)]
    )
  },
  
  update: (settings) => {
    Object.entries(settings).forEach(([key, value]) => {
      settingsDB.set(key, value)
    })
  }
}

export default db
