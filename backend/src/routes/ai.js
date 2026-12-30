import express from 'express'
import rateLimit from 'express-rate-limit'
import { chatWithAI } from '../controllers/aiController.js'

const router = express.Router()

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Too many AI requests. Please slow down and try again shortly.' },
})

router.post('/chat', aiLimiter, chatWithAI)

export default router
