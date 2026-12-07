import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Building2, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { authApi } from '../services/api'

export default function ForgotPassword() {
  const [email, setEmail]     = useState('')
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent]       = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.forgotPassword(email)
      setSent(true)
    } catch (err) {
      setError(err.error || err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#080a0f] flex items-center justify-center px-4 pt-20 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#10141d] border border-[#222939] rounded-2xl shadow-2xl shadow-black/50 p-8 w-full max-w-md"
      >
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-[#f59e0b] rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-amber-500/20">
            <Building2 size={24} className="text-[#080a0f]" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#f3f5f8]">Forgot Password?</h1>
          <p className="text-[#96a1b4] text-sm mt-1">
            {sent
              ? "We've sent you a reset link"
              : "Enter your email and we'll send you a reset link"}
          </p>
        </div>

        {sent ? (
          <div className="text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={28} className="text-emerald-400" />
            </div>
            <p className="text-sm text-[#96a1b4]">
              If an account exists for <span className="font-semibold text-[#f3f5f8]">{email}</span>,
              you'll receive an email with a link to reset your password within a few minutes.
            </p>
            <p className="text-xs text-[#657086]">Didn't get it? Check your spam folder, or try again.</p>
            <button
              onClick={() => { setSent(false); setEmail('') }}
              className="text-sm text-[#f59e0b] font-semibold hover:text-[#fbbf24]"
            >
              Try a different email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-lg px-4 py-3">{error}</div>}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#657086]" />
                <input
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
              {loading ? 'Sending link…' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <Link to="/login" className="flex items-center justify-center gap-1.5 text-sm text-[#96a1b4] hover:text-[#f3f5f8] mt-6">
          <ArrowLeft size={14} /> Back to Sign In
        </Link>
      </motion.div>
    </div>
  )
}
