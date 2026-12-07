import { useState, useEffect } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  User,
  Mail,
  Phone,
  Building2,
  Save,
  CheckCircle2,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronDown,
  Heart,
  Plus,
  Globe,
  Coins,
  HelpCircle,
  FileText,
  Pencil,
  ArrowLeft,
  BadgeCheck,
  LayoutDashboard,
} from 'lucide-react'
import { useAuthStore } from '../store/useAuthStore'
import { authApi, favoriteApi, propertyApi } from '../services/api'
import { getInitials } from '../utils/helpers'

export default function Profile() {
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuthStore()
  const [form, setForm] = useState({ name: '', phone: '', email: '' })
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const [error, setError]     = useState('')

  const [showEditPanel, setShowEditPanel] = useState(false)
  const [showSecurity, setShowSecurity] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword]         = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPw, setShowPw] = useState(false)

  const { data: savedProperties } = useQuery({
    queryKey: ['my-favorites'],
    queryFn: favoriteApi.getAll,
    enabled: isAuthenticated,
  })

  const { data: myListings } = useQuery({
    queryKey: ['my-properties'],
    queryFn: propertyApi.getMine,
    enabled: isAuthenticated,
  })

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

  const handleSignOut = () => {
    logout()
    navigate('/')
  }

  const savedCount = savedProperties?.length || user?.favorites?.length || 0
  const listedCount = myListings?.length || 0

  return (
    <div className="pt-16 min-h-screen bg-[#05070b] pb-28">
      <div className="max-w-xl mx-auto px-4 py-6 sm:py-8">
        {/* Top Bar (matching video 01:12) */}
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="w-9 h-9 rounded-full bg-[#0e131d] border border-[#20293a] flex items-center justify-center text-[#f4f7fc] hover:bg-[#161d2b] transition-colors"
          >
            <ArrowLeft size={17} />
          </button>
          <h1 className="text-xl font-extrabold text-[#f4f7fc] tracking-tight">Profile</h1>
        </div>

        {/* User Header Row (matching video 01:12) */}
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-full bg-[#161d2b] border-2 border-[#3b82f6]/50 flex items-center justify-center text-[#f4f7fc] text-xl font-extrabold shrink-0">
            {getInitials(user?.name || 'U')}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-lg font-extrabold text-[#f4f7fc] truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-[#94a3b8] truncate">{user?.email || user?.phone || 'Bharat Properties member'}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-[#94a3b8]">
                {user?.role === 'ADMIN' ? 'Administrator' : 'Property owner'}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#60a5fa]">
                <BadgeCheck size={13} /> Verified
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowEditPanel((v) => !v)}
            aria-label="Edit profile"
            className="w-9 h-9 rounded-full bg-[#0e131d] border border-[#20293a] hover:border-[#3b82f6]/50 flex items-center justify-center text-[#94a3b8] hover:text-[#f4f7fc] transition-colors shrink-0"
          >
            <Pencil size={15} />
          </button>
        </div>

        {/* 2-Column Stats Row: Saved | Listed (matching video 01:12) */}
        <div className="grid grid-cols-2 gap-3 mb-7">
          <Link
            to="/favorites"
            className="bg-[#0e131d] border border-[#20293a] hover:border-[#3b82f6]/45 rounded-2xl p-4 text-center transition-colors"
          >
            <p className="text-xl font-extrabold text-[#f4f7fc]">{savedCount}</p>
            <p className="text-xs text-[#94a3b8] mt-0.5">Saved</p>
          </Link>
          <Link
            to="/my-listings"
            className="bg-[#0e131d] border border-[#20293a] hover:border-[#3b82f6]/45 rounded-2xl p-4 text-center transition-colors"
          >
            <p className="text-xl font-extrabold text-[#f4f7fc]">{listedCount}</p>
            <p className="text-xs text-[#94a3b8] mt-0.5">Listed</p>
          </Link>
        </div>

        {/* Expandable Edit Profile & Security Form */}
        {showEditPanel && (
          <div className="bg-[#0e131d] border border-[#3b82f6]/40 rounded-2xl p-5 mb-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#f4f7fc]">Edit Profile & Security</h2>
              <button type="button" onClick={() => setShowEditPanel(false)} className="text-xs text-[#94a3b8] hover:text-[#f4f7fc]">
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl px-4 py-3">{error}</div>}
              {saved && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-xl px-4 py-3 flex items-center gap-2">
                  <CheckCircle2 size={15} /> Profile updated successfully
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#94a3b8] mb-1.5">Full Name</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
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
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#94a3b8] mb-1.5">Mobile Number</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input-field pl-10"
                    placeholder="10-digit mobile number"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#94a3b8] mb-1.5">Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input-field pl-10"
                    placeholder="you@example.com"
                  />
                </div>
                {emailChanged && (
                  <p className="text-xs text-[#60a5fa] mt-1">Changing your email requires your current password below.</p>
                )}
              </div>

              <div className="border border-[#20293a] rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowSecurity(!showSecurity)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-[#161d2b] text-xs font-bold text-[#f4f7fc]"
                >
                  <span className="flex items-center gap-2"><Lock size={14} className="text-[#60a5fa]" /> Change Password</span>
                  <ChevronDown size={14} className={`transition-transform ${showSecurity ? 'rotate-180' : ''}`} />
                </button>

                {showSecurity && (
                  <div className="p-4 space-y-3 bg-[#0a0e17]">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#94a3b8] mb-1">New Password</label>
                      <div className="relative">
                        <input
                          type={showPw ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="input-field pr-10"
                          placeholder="At least 6 characters"
                        />
                        <button type="button" onClick={() => setShowPw(!showPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-[#f4f7fc]">
                          {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#94a3b8] mb-1">Confirm New Password</label>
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
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#94a3b8] mb-1">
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
                </div>
              )}

              <button type="submit" disabled={saving} className="btn-primary w-full justify-center py-3 text-sm">
                <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}

        {/* MY ACTIVITY Section (matching video 01:12) */}
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-2.5 px-1">MY ACTIVITY</p>
        <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl divide-y divide-[#20293a] overflow-hidden mb-7">
          <Link to="/favorites" className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-[#161d2b] transition-colors">
            <div className="w-9 h-9 rounded-xl bg-[#161d2b] text-[#60a5fa] flex items-center justify-center shrink-0">
              <Heart size={17} />
            </div>
            <span className="flex-1 text-sm font-semibold text-[#f4f7fc]">Saved properties</span>
            <ChevronRight size={16} className="text-[#64748b]" />
          </Link>

          <Link to="/my-listings" className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-[#161d2b] transition-colors">
            <div className="w-9 h-9 rounded-xl bg-[#161d2b] text-[#60a5fa] flex items-center justify-center shrink-0">
              <Building2 size={17} />
            </div>
            <span className="flex-1 text-sm font-semibold text-[#f4f7fc]">My properties</span>
            <ChevronRight size={16} className="text-[#64748b]" />
          </Link>

          <Link to="/post-property" className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-[#161d2b] transition-colors">
            <div className="w-9 h-9 rounded-xl bg-[#161d2b] text-[#60a5fa] flex items-center justify-center shrink-0">
              <Plus size={17} />
            </div>
            <span className="flex-1 text-sm font-semibold text-[#f4f7fc]">List your property</span>
            <ChevronRight size={16} className="text-[#64748b]" />
          </Link>

          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-[#161d2b] transition-colors">
              <div className="w-9 h-9 rounded-xl bg-[#3b82f6]/15 text-[#60a5fa] flex items-center justify-center shrink-0">
                <LayoutDashboard size={17} />
              </div>
              <span className="flex-1 text-sm font-semibold text-[#f4f7fc]">Admin Control Center</span>
              <ChevronRight size={16} className="text-[#64748b]" />
            </Link>
          )}
        </div>

        {/* ACCOUNT Section (matching video 01:13) */}
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-2.5 px-1">ACCOUNT</p>
        <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl divide-y divide-[#20293a] overflow-hidden mb-8">
          <button
            type="button"
            onClick={() => setShowEditPanel((v) => !v)}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 hover:bg-[#161d2b] transition-colors text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-[#161d2b] text-[#60a5fa] flex items-center justify-center shrink-0">
              <User size={17} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#f4f7fc]">Edit profile & password</p>
              <p className="text-xs text-[#64748b]">Name, mobile number, email, security</p>
            </div>
            <ChevronRight size={16} className="text-[#64748b]" />
          </button>

          <div className="flex items-center gap-3.5 px-4 py-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#161d2b] text-[#60a5fa] flex items-center justify-center shrink-0">
              <Globe size={17} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#f4f7fc]">Country</p>
              <p className="text-xs text-[#64748b]">🇮🇳 India</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 px-4 py-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#161d2b] text-[#60a5fa] flex items-center justify-center shrink-0">
              <Coins size={17} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#f4f7fc]">Currency</p>
              <p className="text-xs text-[#64748b]">INR (₹ · Indian Rupee)</p>
            </div>
          </div>

          <Link to="/support" className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-[#161d2b] transition-colors">
            <div className="w-9 h-9 rounded-xl bg-[#161d2b] text-[#60a5fa] flex items-center justify-center shrink-0">
              <HelpCircle size={17} />
            </div>
            <span className="flex-1 text-sm font-semibold text-[#f4f7fc]">Support</span>
            <ChevronRight size={16} className="text-[#64748b]" />
          </Link>

          <Link to="/terms" className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-[#161d2b] transition-colors">
            <div className="w-9 h-9 rounded-xl bg-[#161d2b] text-[#60a5fa] flex items-center justify-center shrink-0">
              <FileText size={17} />
            </div>
            <span className="flex-1 text-sm font-semibold text-[#f4f7fc]">Legal & Privacy</span>
            <ChevronRight size={16} className="text-[#64748b]" />
          </Link>

          <Link to="/forgot-password" className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-[#161d2b] transition-colors">
            <div className="w-9 h-9 rounded-xl bg-[#161d2b] text-[#60a5fa] flex items-center justify-center shrink-0">
              <ShieldCheck size={17} />
            </div>
            <span className="flex-1 text-sm font-semibold text-[#f4f7fc]">Reset Password</span>
            <ChevronRight size={16} className="text-[#64748b]" />
          </Link>
        </div>

        {/* Sign Out & Member Since (matching video 01:14) */}
        <div className="text-center space-y-2">
          <button
            type="button"
            onClick={handleSignOut}
            className="text-sm font-bold text-rose-400 hover:text-rose-300 transition-colors px-6 py-2"
          >
            Sign out
          </button>
          {user?.createdAt && (
            <p className="text-xs text-[#64748b]">
              Member since {new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
