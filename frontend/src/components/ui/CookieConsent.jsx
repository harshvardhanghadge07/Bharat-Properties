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
          <div className="bg-[#10141d]/95 backdrop-blur-md border border-[#222939] rounded-2xl shadow-2xl shadow-black/60 p-5 md:p-6 text-[#f3f5f8] relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#f59e0b]" />

            <div className="flex items-start gap-3.5">
              <div className="p-2.5 bg-[#f59e0b]/15 border border-[#f59e0b]/30 text-[#f59e0b] rounded-xl flex-shrink-0 mt-0.5">
                <Cookie className="w-6 h-6" />
              </div>

              <div className="flex-1 pr-4">
                <div className="flex items-center gap-1.5 font-bold text-[#f3f5f8] text-base mb-1">
                  <span>We value your privacy</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400 inline-block" />
                </div>
                <p className="text-xs md:text-sm text-[#96a1b4] leading-relaxed mb-4">
                  Bharat Properties uses cookies and similar technologies to enhance your browsing experience, deliver personalized property recommendations, and analyze traffic.{' '}
                  <Link
                    to="/privacy"
                    className="text-[#f59e0b] hover:text-[#fbbf24] underline font-medium"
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
                    className="py-2.5 px-4 text-sm font-semibold text-[#96a1b4] hover:text-[#f3f5f8] bg-[#181e2b] hover:bg-[#222939] border border-[#222939] rounded-lg transition-colors text-center"
                  >
                    Essential Only
                  </button>
                </div>
              </div>

              <button
                onClick={handleDecline}
                className="text-[#657086] hover:text-[#f3f5f8] p-1 rounded-lg hover:bg-[#181e2b] transition-colors"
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
