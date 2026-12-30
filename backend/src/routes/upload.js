import express from 'express'
import multer from 'multer'
import fs from 'fs/promises'
import path from 'path'
import rateLimit from 'express-rate-limit'
import { uploadImage } from '../services/cloudinary.js'
import { authenticate } from '../middleware/auth.js'
import { logSecurityEvent } from '../utils/securityLogger.js'

const router = express.Router()

const ALLOWED_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'])
const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif'])

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { error: 'Too many upload requests. Please try again later.' },
})

const upload = multer({
  dest: '/tmp/uploads/',
  limits: { fileSize: 10 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase()
    if (!ALLOWED_MIME.has(file.mimetype) || !ALLOWED_EXT.has(ext)) {
      const err = new Error('Only JPG, PNG, WebP, and AVIF images are allowed.')
      err.status = 400
      return cb(err)
    }
    cb(null, true)
  },
})

// Any authenticated user can upload images for their own property listing
router.post('/', authenticate, uploadLimiter, upload.array('images', 5), async (req, res, next) => {
  const files = req.files || []
  try {
    if (files.length === 0) {
      return res.status(400).json({ error: 'No images uploaded' })
    }
    const urls = await Promise.all(files.map((f) => uploadImage(f.path)))
    res.json({ urls })
  } catch (err) {
    logSecurityEvent('UPLOAD_FAILED', { userId: String(req.user._id), ip: req.ip, message: err.message })
    next(err)
  } finally {
    // Always remove temporary upload files to prevent disk exhaustion
    await Promise.allSettled(files.map((f) => fs.unlink(f.path)))
  }
})

export default router
