import { logSecurityEvent } from '../utils/securityLogger.js'

export const errorHandler = (err, req, res, next) => {
  const status = err.status || 500
  const isProd = process.env.NODE_ENV === 'production'

  if (status >= 500) {
    logSecurityEvent('SERVER_ERROR', {
      method: req.method,
      path: req.originalUrl,
      status,
      ip: req.ip,
      message: err.message,
    })
  } else {
    console.error('Error:', err.message)
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field'
    return res.status(400).json({ error: `${field} already exists` })
  }
  // Mongoose validation
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message)
    return res.status(400).json({ error: messages.join(', ') })
  }
  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID format' })
  }
  // Multer file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Each image must be smaller than 10 MB.' })
  }
  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({ error: 'You can upload up to 5 images at once.' })
  }

  res.status(status).json({
    error: status >= 500 && isProd ? 'Internal Server Error' : err.message || 'Internal Server Error',
    ...(!isProd && { stack: err.stack }),
  })
}
