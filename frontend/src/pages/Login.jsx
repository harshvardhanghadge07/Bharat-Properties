import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Building2, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'
import GoogleAuthButton from '../components/ui/GoogleAuthButton'

export default function Login() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = params.get('redirect') || '/'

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
          <h1 className="text-2xl font-extrabold tracking-tight text-[#f3f5f8]">Welcome Back</h1>
          <p className="text-[#96a1b4] text-sm mt-1">Sign in to Bharat Properties</p>
        </div>

        <GoogleAuthButton redirect={redirect} />

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#222939]" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
            <span className="bg-[#10141d] px-3 text-[#657086] font-bold">Or continue with email</span>
          </div>
        </div>

        <EmailLoginForm redirect={redirect} />

        <p className="text-center text-sm text-[#96a1b4] mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#f59e0b] font-semibold hover:text-[#fbbf24]">Register here</Link>
        </p>
      </motion.div>
    </div>
  )
}

// ───────────────── Email Login Flow ─────────────────
function EmailLoginForm({ redirect }) {
  const [form, setForm]     = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form)
      navigate(user.role === 'ADMIN' ? '/admin' : redirect)
    } catch (err) {
      setError(err.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-lg px-4 py-3">{error}</div>}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Email</label>
        <input type="email" required value={form.email} onChange={(e) => setForm({...form, email: e.target.value})}
          className="input-field" placeholder="you@example.com" />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4]">Password</label>
          <Link to="/forgot-password" className="text-xs text-[#f59e0b] font-semibold hover:text-[#fbbf24]">
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <input type={showPw ? 'text' : 'password'} required value={form.password}
            onChange={(e) => setForm({...form, password: e.target.value})}
            className="input-field pr-10" placeholder="••••••••" />
          <button type="button" onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#657086] hover:text-[#f3f5f8]">
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
        {loading ? 'Signing in…' : 'Sign In'}
      </button>
    </form>
  )
}
