import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Building2, Eye, EyeOff, CheckCircle2, KeyRound } from 'lucide-react'
import { authApi } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'

export default function ResetPassword() {
  const { token: paramToken } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const detectedToken = (paramToken || searchParams.get('token') || searchParams.get('code') || '').trim()
  const [token, setToken]         = useState(detectedToken)
  const [password, setPassword]   = useState('')
  const [confirm, setConfirm]     = useState('')
  const [showPw, setShowPw]       = useState(false)
  const [error, setError]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [success, setSuccess]     = useState(false)

  useEffect(() => {
    if (detectedToken && !token) setToken(detectedToken)
  }, [detectedToken])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const cleanToken = token.trim()
    if (!cleanToken) {
      setError('Reset code is required. Please paste the code from your email.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      const { user, token: jwtToken } = await authApi.resetPassword({ token: cleanToken, password })

      localStorage.setItem('bp_token', jwtToken)
      useAuthStore.setState({ user, token: jwtToken, isAuthenticated: true })

      setSuccess(true)
      setTimeout(() => navigate(user.role === 'ADMIN' ? '/admin' : '/'), 1800)
    } catch (err) {
      setError(err.error || 'This reset link or code is invalid or has expired.')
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
          <h1 className="text-2xl font-extrabold tracking-tight text-[#f3f5f8]">Set a New Password</h1>
          <p className="text-[#96a1b4] text-sm mt-1">Choose a strong password for your account</p>
        </div>

        {success ? (
          <div className="text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={28} className="text-emerald-400" />
            </div>
            <p className="text-sm text-[#96a1b4]">Password reset successful! Redirecting you now…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-lg px-4 py-3">{error}</div>}

            {!paramToken && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Reset Code</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    className="input-field pl-10 font-mono text-xs"
                    placeholder="Paste the reset code from your email"
                  />
                  <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#657086]" />
                </div>
                <p className="text-xs text-[#657086] mt-1">Copy and paste the code from your password reset email.</p>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">New Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pr-10"
                  placeholder="At least 6 characters"
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#657086] hover:text-[#f3f5f8]">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Confirm New Password</label>
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="input-field"
                placeholder="Re-enter password"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
              {loading ? 'Resetting…' : 'Reset Password'}
            </button>
          </form>
        )}

        <Link to="/login" className="flex items-center justify-center gap-1.5 text-sm text-[#96a1b4] hover:text-[#f3f5f8] mt-6">
          Back to Sign In
        </Link>
      </motion.div>
    </div>
  )
}
