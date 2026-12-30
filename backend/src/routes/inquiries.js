import express from 'express'
import rateLimit from 'express-rate-limit'
import { createInquiry, getInquiries, markRead, deleteInquiry } from '../controllers/inquiryController.js'
import { authenticate, requireAdmin, attachUserIfPresent } from '../middleware/auth.js'

const router = express.Router()

const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many inquiries submitted. Please try again later.' },
})

router.post('/',        inquiryLimiter, attachUserIfPresent, createInquiry)
router.get('/',         authenticate, requireAdmin, getInquiries)
router.put('/:id/read', authenticate, requireAdmin, markRead)
router.delete('/:id',   authenticate, requireAdmin, deleteInquiry)

export default router
