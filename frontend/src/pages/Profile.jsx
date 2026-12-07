import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Mail, Phone, Building2, Save, CheckCircle2, ShieldCheck, Lock, Eye, EyeOff, ChevronDown } from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'
import { authApi } from '../services/api'

export default function Profile() {
  const { user, isAuthenticated } = useAuthStore()
  const [form, setForm] = useState({ name: '', phone: '', email: '' })
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const [error, setError]     = useState('')

  const [showSecurity, setShowSecurity] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword]         = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPw, setShowPw] = useState(false)

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '', email: user.email || '' })
  }, [user])

  if (!isAuthenticated) return <Navigate to="/login?redirect=/profile" replace />

  const emailChanged = form.email.trim().toLowerCase() !== (user?.email || '').toLowerCase()
  const wantsPasswordChange = newPassword.length > 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaved(false)

    if (wantsPasswordChange) {
      if (newPassword.length < 6) return setError('New password must be at least 6 characters')
      if (newPassword !== confirmPassword) return setError('New passwords do not match')
    }
    if ((emailChanged || wantsPasswordChange) && user?.password !== null && !currentPassword) {
      return setError('Please enter your current password to change email or password')
    }

    setSaving(true)
    try {
      const payload = { name: form.name, phone: form.phone }
      if (emailChanged) payload.email = form.email
      if (wantsPasswordChange) payload.newPassword = newPassword
      if (emailChanged || wantsPasswordChange) payload.currentPassword = currentPassword

      const updated = await authApi.update(payload)
      useAuthStore.setState({ user: updated })
      setSaved(true)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setShowSecurity(false)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setError(err.error || 'Failed to update profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="pt-16 min-h-screen bg-[#080a0f] pb-16">
      <div className="max-w-2xl mx-auto px-4 py-6 sm:py-10">
        <div className="mb-6">
          <p className="estate-eyebrow mb-1">Account</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#f3f5f8]">My Profile</h1>
          <p className="text-[#96a1b4] text-xs sm:text-sm mt-0.5">Manage your account details and security</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#10141d] border border-[#222939] rounded-2xl p-5 sm:p-8"
        >
          {/* Avatar + summary */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6 sm:mb-8 pb-6 sm:pb-8 border-b border-[#222939]">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#f59e0b] flex items-center justify-center text-[#080a0f] text-xl sm:text-2xl font-extrabold shrink-0 shadow-lg shadow-amber-500/20">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-bold text-[#f3f5f8]">{user?.name || 'User'}</p>
              <p className="text-sm text-[#96a1b4] flex items-center gap-1">
                {user?.role === 'ADMIN' ? (
                  <><ShieldCheck size={13} className="text-[#f59e0b]" /> Administrator</>
                ) : (
                  'Member'
                )}
                {user?.createdAt && ` · Joined ${new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-lg px-4 py-3">{error}</div>}
            {saved && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
                <CheckCircle2 size={15} /> Profile updated successfully
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#657086]" />
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="input-field pl-10"
                  placeholder="Your full name"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Mobile Number</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#657086]" />
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field pl-10"
                  placeholder="10-digit mobile number"
                />
              </div>
              {user?.phoneVerified && (
                <p className="text-xs text-emerald-400 flex items-center gap-1 mt-1">
                  <CheckCircle2 size={12} /> Verified
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#657086]" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field pl-10"
                  placeholder="you@example.com"
                />
              </div>
              {emailChanged && (
                <p className="text-xs text-amber-400 mt-1">Changing your email requires your current password below.</p>
              )}
            </div>

            {/* Security section */}
            <div className="border border-[#222939] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowSecurity(!showSecurity)}
                className="w-full flex items-center justify-between px-4 py-3 bg-[#181e2b] text-sm font-semibold text-[#f3f5f8]"
              >
                <span className="flex items-center gap-2"><Lock size={14} className="text-[#f59e0b]" /> Change Password</span>
                <ChevronDown size={14} className={`transition-transform ${showSecurity ? 'rotate-180' : ''}`} />
              </button>

              {showSecurity && (
                <div className="p-4 space-y-4 bg-[#10141d]">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">New Password</label>
                    <div className="relative">
                      <input
                        type={showPw ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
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
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="input-field"
                      placeholder="Re-enter new password"
                    />
                  </div>
                </div>
              )}
            </div>

            {(emailChanged || wantsPasswordChange) && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">
                  Current Password <span className="text-rose-400">*</span>
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-field"
                  placeholder="Confirm it's you"
                  required
                />
                <p className="text-xs text-[#657086] mt-1">Required to confirm changes to email or password.</p>
              </div>
            )}

            <button type="submit" disabled={saving} className="btn-primary w-full justify-center py-3 text-base">
              <Save size={16} /> {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </motion.div>

        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <Link to="/my-listings" className="flex-1 bg-[#10141d] border border-[#222939] rounded-xl px-5 py-4 text-sm font-semibold text-[#f3f5f8] hover:border-[#f59e0b]/50 transition-colors flex items-center gap-2 justify-center">
            <Building2 size={16} className="text-[#f59e0b]" /> View My Listings
          </Link>
          <Link to="/forgot-password" className="flex-1 bg-[#10141d] border border-[#222939] rounded-xl px-5 py-4 text-sm font-semibold text-[#f3f5f8] hover:border-[#f59e0b]/50 transition-colors flex items-center gap-2 justify-center">
            <ShieldCheck size={16} className="text-[#f59e0b]" /> Forgot Password Instead
          </Link>
        </div>
      </div>
    </div>
  )
}
