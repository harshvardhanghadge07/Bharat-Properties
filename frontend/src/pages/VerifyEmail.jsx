import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Building2, CheckCircle2 } from 'lucide-react'

export default function VerifyEmail() {
  const navigate = useNavigate()

  useEffect(() => {
    const timer = setTimeout(() => navigate('/'), 3000)
    return () => clearTimeout(timer)
  }, [navigate])

  return (
    <div className="min-h-screen bg-[#080a0f] flex items-center justify-center px-4 pt-20 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#10141d] border border-[#222939] rounded-2xl shadow-2xl shadow-black/50 p-8 w-full max-w-md text-center"
      >
        <div className="w-12 h-12 bg-[#f59e0b] rounded-xl flex items-center justify-center mx-auto mb-3">
          <Building2 size={24} className="text-[#080a0f]" />
        </div>
        <div className="space-y-4">
          <div className="w-14 h-14 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={28} className="text-emerald-400" />
          </div>
          <h1 className="text-xl font-extrabold text-[#f3f5f8]">Email Verification Not Required</h1>
          <p className="text-sm text-[#96a1b4]">
            Email verification is no longer required on Bharat Properties. Redirecting you to home page…
          </p>
          <Link to="/" className="btn-primary inline-flex justify-center py-2.5 px-6 mt-2">
            Go to Home
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
