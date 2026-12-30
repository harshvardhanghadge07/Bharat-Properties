import express from 'express'
import rateLimit from 'express-rate-limit'
import {
  register,
  login,
  googleAuth,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  searchUsers,
  setupAdminMfa,
  enableAdminMfa,
  disableAdminMfa,
} from '../controllers/authController.js'
import { authenticate, requireAdmin, attachUserIfPresent } from '../middleware/auth.js'

const router = express.Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many authentication attempts. Please try again later.' },
})

// Prevent abuse of the forgot-password endpoint (email bombing)
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 5,                    // max 5 requests per IP per 15 min
  message: { error: 'Too many password reset requests. Please try again later.' },
})

const verificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many verification requests. Please try again later.' },
})

router.post('/register', authLimiter, register)
router.post('/login',    authLimiter, login)
router.post('/google',   authLimiter, googleAuth)
router.get('/me',        authenticate, getMe)
router.put('/me',        authenticate, updateProfile)

router.post('/forgot-password', forgotPasswordLimiter, forgotPassword)
router.post('/reset-password',  authLimiter, resetPassword)

router.post('/verify-email',        authLimiter, verifyEmail)
router.post('/resend-verification', attachUserIfPresent, verificationLimiter, resendVerification)

// Admin MFA management (opt-in TOTP)
router.post('/admin/mfa/setup',   authenticate, requireAdmin, authLimiter, setupAdminMfa)
router.post('/admin/mfa/enable',  authenticate, requireAdmin, authLimiter, enableAdminMfa)
router.post('/admin/mfa/disable', authenticate, requireAdmin, authLimiter, disableAdminMfa)

router.get('/admin/search-users', authenticate, requireAdmin, searchUsers)

export default router
