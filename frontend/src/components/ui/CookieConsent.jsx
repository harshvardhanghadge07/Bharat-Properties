import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Cookie, ShieldCheck, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('bp_cookie_consent')
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 800)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('bp_cookie_consent', 'accepted')
    setIsVisible(false)
  }

  const handleDecline = () => {
    localStorage.setItem('bp_cookie_consent', 'declined')
    setIsVisible(false)
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 100, opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="fixed bottom-4 left-4 right-4 md:left-6 md:right-auto md:max-w-md z-[9999]"
        >
          <div className="bg-[#0e131d]/95 backdrop-blur-md border border-[#20293a] rounded-2xl shadow-2xl shadow-black/60 p-5 md:p-6 text-[#f4f7fc] relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#3b82f6]" />

            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-[#3b82f6]/15 border border-[#3b82f6]/30 text-[#3b82f6] rounded-xl flex-shrink-0 mt-0.5">
                <Cookie className="w-6 h-6" />
              </div>

              <div className="flex-1 pr-4">
                <div className="flex items-center gap-1.5 font-bold text-[#f4f7fc] text-base mb-1">
                  <span>We value your privacy</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400 inline-block" />
                </div>
                <p className="text-xs md:text-sm text-[#94a3b8] leading-relaxed mb-4">
                  Bharat Properties uses cookies and similar technologies to enhance your browsing experience, deliver personalized property recommendations, and analyze traffic.{' '}
                  <Link
                    to="/privacy"
                    className="text-[#3b82f6] hover:text-[#60a5fa] underline font-medium"
                  >
                    Privacy Policy
                  </Link>
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <button
                    onClick={handleAccept}
                    className="btn-primary py-2.5 px-5 text-sm justify-center transition-all"
                  >
                    Allow All Cookies
                  </button>

                  <button
                    onClick={handleDecline}
                    className="py-2.5 px-4 text-sm font-semibold text-[#94a3b8] hover:text-[#f4f7fc] bg-[#161d2b] hover:bg-[#20293a] border border-[#20293a] rounded-lg transition-colors text-center"
                  >
                    Essential Only
                  </button>
                </div>
              </div>

              <button
                onClick={handleDecline}
                className="text-[#64748b] hover:text-[#f4f7fc] p-1 rounded-lg hover:bg-[#161d2b] transition-colors"
                aria-label="Close cookie consent banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
