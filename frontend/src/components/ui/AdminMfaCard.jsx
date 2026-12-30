import { useState } from 'react'
import { ShieldCheck, ShieldAlert, Copy, Check, KeyRound, ExternalLink } from 'lucide-react'
import { authApi } from '../../services/api'
import { useAuthStore } from '../../store/useAuthStore'

export default function AdminMfaCard() {
  const { user, fetchMe } = useAuthStore()
  const mfaEnabled = Boolean(user?.mfaEnabled)

  const [setupData, setSetupData] = useState(null) // { secret, otpauthUri }
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [copied, setCopied] = useState(false)

  const handleSetup = async () => {
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const data = await authApi.setupAdminMfa()
      setSetupData(data)
      setCode('')
    } catch (err) {
      setError(err?.error || 'Could not start 2FA setup. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleEnable = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await authApi.enableAdminMfa(code.trim())
      await fetchMe()
      setSetupData(null)
      setCode('')
      setSuccess('Two-factor authentication is now enabled for your admin account.')
    } catch (err) {
      setError(err?.error || 'Invalid verification code.')
    } finally {
      setLoading(false)
    }
  }

  const handleDisable = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await authApi.disableAdminMfa(code.trim())
      await fetchMe()
      setCode('')
      setSuccess('Two-factor authentication has been disabled.')
    } catch (err) {
      setError(err?.error || 'Invalid verification code.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopySecret = async () => {
    if (!setupData?.secret) return
    try {
      await navigator.clipboard.writeText(setupData.secret)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <section
      className="bg-[#0e131d] rounded-2xl border border-[#20293a] p-5 sm:p-6 mt-6"
      aria-labelledby="admin-mfa-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              mfaEnabled
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                : 'bg-[#3b82f6]/15 text-[#60a5fa] border-[#3b82f6]/30'
            }`}
          >
            {mfaEnabled ? <ShieldCheck size={20} /> : <ShieldAlert size={20} />}
          </div>
          <div>
            <h2 id="admin-mfa-heading" className="font-bold text-[#f4f7fc] text-base">
              Admin Two-Factor Authentication (2FA)
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              Protect your admin login using a 6-digit TOTP code from Google Authenticator, Authy, or Microsoft Authenticator.
            </p>
          </div>
        </div>
        <span
          className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${
            mfaEnabled
              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
              : 'bg-[#161d2b] text-[#94a3b8] border-[#20293a]'
          }`}
        >
          {mfaEnabled ? 'Enabled' : 'Not Enabled'}
        </span>
      </div>

      {error && (
        <div role="alert" className="mb-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl px-3.5 py-2.5">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="mb-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-xl px-3.5 py-2.5">
          {success}
        </div>
      )}

      {!mfaEnabled && !setupData && (
        <button
          type="button"
          onClick={handleSetup}
          disabled={loading}
          className="btn-primary text-xs sm:text-sm py-2.5 px-4 rounded-xl inline-flex items-center gap-2"
        >
          <KeyRound size={15} />
          {loading ? 'Preparing 2FA…' : 'Set Up 2FA'}
        </button>
      )}

      {!mfaEnabled && setupData && (
        <div className="space-y-4 bg-[#161d2b]/60 border border-[#20293a] rounded-xl p-4">
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#f4f7fc]">
              1. Add this setup key to your authenticator app:
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="flex-1 min-w-0 bg-[#05070b] border border-[#20293a] rounded-lg px-3 py-2 text-xs font-mono text-[#60a5fa] tracking-wider break-all">
                {setupData.secret}
              </code>
              <button
                type="button"
                onClick={handleCopySecret}
                className="btn-outline text-xs py-2 px-3 rounded-lg inline-flex items-center gap-1.5 shrink-0"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            {setupData.otpauthUri && (
              <a
                href={setupData.otpauthUri}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60a5fa] hover:underline mt-1"
              >
                Open in Authenticator app <ExternalLink size={12} />
              </a>
            )}
          </div>

          <form onSubmit={handleEnable} className="space-y-3 pt-3 border-t border-[#20293a]">
            <label htmlFor="admin-mfa-enable-code" className="block text-xs font-bold text-[#f4f7fc]">
              2. Enter the 6-digit code shown in your app:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="admin-mfa-enable-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="input-field font-mono tracking-[0.25em] text-center sm:w-44"
              />
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="btn-primary text-xs sm:text-sm py-2.5 px-5 rounded-xl justify-center"
              >
                {loading ? 'Verifying…' : 'Verify & Enable'}
              </button>
              <button
                type="button"
                onClick={() => { setSetupData(null); setCode(''); setError('') }}
                className="btn-outline text-xs sm:text-sm py-2.5 px-4 rounded-xl justify-center"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {mfaEnabled && (
        <form onSubmit={handleDisable} className="space-y-3 pt-3 border-t border-[#20293a]">
          <label htmlFor="admin-mfa-disable-code" className="block text-xs font-semibold text-[#94a3b8]">
            To disable 2FA, enter your current 6-digit authenticator code:
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="admin-mfa-disable-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\d{6}"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              className="input-field font-mono tracking-[0.25em] text-center sm:w-44"
            />
            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Disabling…' : 'Disable 2FA'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
