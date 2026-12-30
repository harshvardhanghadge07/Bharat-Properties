import express from 'express'
import rateLimit from 'express-rate-limit'
import { getOverview, recordEvent } from '../controllers/analyticsController.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'

const router = express.Router()

const analyticsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: { error: 'Too many analytics events.' },
})

router.post('/event', analyticsLimiter, recordEvent)
router.get('/overview', authenticate, requireAdmin, getOverview)

export default router
