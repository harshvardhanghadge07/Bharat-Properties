import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Building2, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'
import GoogleAuthButton from '../components/ui/GoogleAuthButton'

export default function Register() {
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
          <h1 className="text-2xl font-extrabold tracking-tight text-[#f3f5f8]">Create Account</h1>
          <p className="text-[#96a1b4] text-sm mt-1">Join Bharat Properties today</p>
        </div>

        <GoogleAuthButton redirect="/" />

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#222939]" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
            <span className="bg-[#10141d] px-3 text-[#657086] font-bold">Or continue with email</span>
          </div>
        </div>

        <EmailRegisterForm />

        <p className="text-center text-sm text-[#96a1b4] mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-[#f59e0b] font-semibold hover:text-[#fbbf24]">Sign in</Link>
        </p>
      </motion.div>
    </div>
  )
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[6-9]\d{9}$/
const normalizePhone = (v) => v.trim().replace(/[\s-]/g, '').replace(/^(\+91|91|0)/, '')

function EmailRegisterForm() {
  const [form, setForm]     = useState({ name: '', email: '', phone: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!EMAIL_RE.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    const phone = form.phone.trim()
    if (phone && !PHONE_RE.test(normalizePhone(phone))) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }

    setLoading(true)
    try {
      const email = form.email.trim().toLowerCase()
      await register({ ...form, email, phone: phone || undefined })
      navigate('/')
    } catch (err) {
      setError(err.error || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-lg px-4 py-3">{error}</div>}

      {[
        { key: 'name',     label: 'Full Name *',   type: 'text',     placeholder: 'Your Name' },
        { key: 'email',    label: 'Email *',        type: 'email',    placeholder: 'Your Email' },
        { key: 'phone',    label: 'Mobile Number',  type: 'tel',      placeholder: '+91 xxxxxxxxxx' },
      ].map(({ key, label, type, placeholder }) => (
        <div key={key}>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">{label}</label>
          <input
            type={type}
            required={key !== 'phone'}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            className="input-field"
            placeholder={placeholder}
          />
        </div>
      ))}

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Password *</label>
        <div className="relative">
          <input
            type={showPw ? 'text' : 'password'}
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="input-field pr-10"
            placeholder="Min. 6 characters"
          />
          <button type="button" onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#657086] hover:text-[#f3f5f8]">
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
        {loading ? 'Creating account…' : 'Create Account'}
      </button>
    </form>
  )
}
