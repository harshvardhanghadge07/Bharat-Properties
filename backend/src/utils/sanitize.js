// Escape user input before building MongoDB $regex queries
export const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Recursively remove MongoDB operator keys ($ne, $gt, etc.) and prototype-pollution keys
const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== 'object') return obj
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i += 1) {
      sanitizeObject(obj[i])
    }
    return obj
  }
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.') || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      delete obj[key]
    } else {
      sanitizeObject(obj[key])
    }
  }
  return obj
}

export const stripNoSqlOperators = (req, _res, next) => {
  if (req.body) sanitizeObject(req.body)
  if (req.query) sanitizeObject(req.query)
  if (req.params) sanitizeObject(req.params)
  next()
}
