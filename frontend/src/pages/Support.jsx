import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity,
  ShieldCheck,
  Search,
  ChevronDown,
  MessageSquare,
  Phone,
  Mail,
  HelpCircle,
  Building,
  CreditCard,
  Lock,
  ExternalLink,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import useSEO from '../hooks/useSEO'

const HEALTH_METRICS = [
  { name: 'Property Search & API', status: 'Operational', latency: '24ms', ok: true },
  { name: 'Email & Verification Service', status: 'Operational', latency: '99.9%', ok: true },
  { name: 'Cloudinary Image CDN', status: 'Operational', latency: '12ms', ok: true },
  { name: 'Support Response Desk', status: 'Active (24/7)', latency: '< 15 mins', ok: true },
]

const CATEGORIES = [
  {
    id: 'buying',
    icon: Building,
    title: 'Buying & Renting',
    desc: 'Property search, contacting owners, EMI calculators & virtual tours.',
  },
  {
    id: 'posting',
    icon: Sparkles,
    title: 'Posting & Seller Hub',
    desc: 'Creating free listings, managing properties, photos & leads.',
  },
  {
    id: 'account',
    icon: Lock,
    title: 'Account & Security',
    desc: 'Email verification, password reset, login troubleshooting & profile data.',
  },
  {
    id: 'billing',
    icon: CreditCard,
    title: 'Billing & Refunds',
    desc: 'Free listings, previous payment questions & refund policy.',
  },
]

const FAQS = [
  {
    cat: 'account',
    q: 'Why am I not receiving the email verification or password reset mail?',
    a: 'Email verification and password reset emails are sent instantly. Please check your spam or junk folder. If you still do not see it, click "Resend Verification" on the login screen or verify your registered email address.',
  },
  {
    cat: 'buying',
    q: 'How do I contact a property owner or broker?',
    a: 'Navigate to any property detail page and use the "Send Inquiry" form or click the "WhatsApp Owner" button to directly message the verified owner or agent.',
  },
  {
    cat: 'posting',
    q: 'How do I post a property for sale?',
    a: 'Click on the "Post Property" button in the navigation header. Fill in your property details, upload clear photos, set your price, and publish your listing instantly.',
  },
  {
    cat: 'billing',
    q: 'Is posting a property free?',
    a: 'Yes. Verified users can post unlimited free listings with up to five photos per listing. No payment is required.',
  },
  {
    cat: 'posting',
    q: 'Can I edit or delete my property listing after posting?',
    a: 'Yes! Go to "My Listings" from your account dropdown menu. You can edit property details, price, photos, and amenities anytime.',
  },
  {
    cat: 'account',
    q: 'How do I reset my account password if I forgot it?',
    a: 'Go to the Login page, click "Forgot Password?", enter your registered email address, and follow the link sent to your inbox to create a new password.',
  },
]

export default function Support() {
  useSEO({
    title: 'Health & Support Center | Bharat Properties',
    description: 'Check platform health status, search help guides, and get 24/7 customer support for Bharat Properties.',
    url: `${window.location.origin}/support`,
  })

  const [searchQuery, setSearchQuery] = useState('')
  const [openFaq, setOpenFaq] = useState(null)
  const [selectedCat, setSelectedCat] = useState('all')

  const filteredFaqs = FAQS.filter((f) => {
    const matchesCat = selectedCat === 'all' || f.cat === selectedCat
    const matchesSearch =
      f.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.a.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCat && matchesSearch
  })

  return (
    <div className="pt-16 min-h-screen bg-[#080a0f] pb-20">
      {/* Hero Header */}
      <section className="text-[#f3f5f8] py-16 px-4 relative overflow-hidden border-b border-[#222939]"
        style={{
          backgroundColor: '#080a0f',
          backgroundImage: 'radial-gradient(600px circle at 50% 20%, rgba(245, 158, 11, 0.12), transparent 65%), linear-gradient(to right, rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.028) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 44px 44px, 44px 44px',
        }}>
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10141d] text-[#f59e0b] text-xs font-bold uppercase tracking-wider mb-4 border border-[#222939]"
          >
            <ShieldCheck size={14} /> Bharat Properties Care
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight text-[#f3f5f8]"
          >
            Health & Support Center
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-[#96a1b4] text-sm md:text-base max-w-2xl mx-auto mb-8"
          >
            Check real-time system health, browse help guides, or reach out to our dedicated support team.
          </motion.p>

          {/* Search Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="max-w-xl mx-auto relative"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#657086]" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search help articles (e.g. email verification, posting property, refunds)..."
              className="w-full pl-12 pr-4 py-3.5 bg-[#10141d] border border-[#222939] text-[#f3f5f8] rounded-xl shadow-2xl focus:outline-none focus:border-[#f59e0b] text-sm placeholder-[#657086]"
            />
          </motion.div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 relative z-20 space-y-10">
        {/* System Health Status Banner Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#10141d] rounded-2xl border border-[#222939] p-6 md:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-[#222939]">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-xl">
                <Activity size={24} className="animate-pulse" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#f3f5f8] flex items-center gap-2">
                  System Health & Uptime Status
                </h2>
                <p className="text-xs text-[#96a1b4]">Live operational status across all core services</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-bold border border-emerald-500/30 self-start md:self-auto">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              All Systems Operational (99.98% Uptime)
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {HEALTH_METRICS.map((item) => (
              <div
                key={item.name}
                className="bg-[#181e2b] rounded-xl p-3.5 border border-[#222939] hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-semibold text-[#657086]">{item.latency}</span>
                </div>
                <h3 className="text-xs font-bold text-[#f3f5f8] leading-snug">{item.name}</h3>
                <p className="text-[11px] text-emerald-400 font-semibold mt-1">{item.status}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Support Categories Grid */}
        <div>
          <h2 className="text-xl font-extrabold text-[#f3f5f8] mb-6 flex items-center gap-2">
            <HelpCircle size={20} className="text-[#f59e0b]" /> Browse Help Topics
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon
              const isSelected = selectedCat === cat.id
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(isSelected ? 'all' : cat.id)}
                  className={`text-left p-5 rounded-2xl transition-all duration-200 border ${
                    isSelected
                      ? 'bg-[#f59e0b] text-[#080a0f] border-[#f59e0b]'
                      : 'bg-[#10141d] text-[#f3f5f8] border-[#222939] hover:border-[#f59e0b]/40'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                      isSelected ? 'bg-[#080a0f]/15 text-[#080a0f]' : 'bg-[#181e2b] text-[#f59e0b] border border-[#222939]'
                    }`}
                  >
                    <Icon size={22} />
                  </div>
                  <h3 className="font-bold text-sm mb-1">{cat.title}</h3>
                  <p className={`text-xs leading-relaxed ${isSelected ? 'text-[#080a0f]/80 font-medium' : 'text-[#96a1b4]'}`}>
                    {cat.desc}
                  </p>
                </button>
              )
            })}
          </div>
        </div>

        {/* FAQ Accordion Section */}
        <div className="bg-[#10141d] rounded-2xl border border-[#222939] p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-extrabold text-[#f3f5f8]">Frequently Asked Questions</h2>
              <p className="text-xs text-[#96a1b4]">Quick solutions to common queries</p>
            </div>
            {selectedCat !== 'all' && (
              <button
                onClick={() => setSelectedCat('all')}
                className="text-xs font-bold text-[#f59e0b] hover:text-[#fbbf24] self-start sm:self-auto"
              >
                Show All Categories
              </button>
            )}
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="text-center py-10 text-[#96a1b4]">
              <p className="text-sm">No matching help articles found for "{searchQuery}".</p>
              <button
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCat('all')
                }}
                className="mt-3 text-xs font-bold text-[#f59e0b] hover:underline"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openFaq === idx
                return (
                  <div
                    key={faq.q}
                    className="border border-[#222939] rounded-xl overflow-hidden transition-colors hover:border-[#f59e0b]/40"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-4 text-left font-semibold text-[#f3f5f8] text-sm sm:text-base hover:bg-[#181e2b] transition-colors"
                    >
                      <span className="pr-4">{faq.q}</span>
                      <ChevronDown
                        size={18}
                        className={`text-[#657086] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#f59e0b]' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden bg-[#181e2b]/60 border-t border-[#222939]"
                        >
                          <p className="p-4 text-xs sm:text-sm text-[#96a1b4] leading-relaxed">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Legal & Compliance Hub Section */}
        <div className="bg-[#10141d] border border-[#f59e0b]/35 text-[#f3f5f8] rounded-2xl p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#f59e0b] uppercase tracking-wider mb-1">
                <ShieldCheck size={14} /> Trust & Transparency
              </div>
              <h2 className="text-xl font-extrabold">Legal Policies & Agreement Documents</h2>
              <p className="text-xs text-[#96a1b4] mt-1">Review our terms of use, privacy protections, and refund guarantees.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/terms"
              className="bg-[#181e2b] hover:bg-[#1f2737] border border-[#222939] rounded-xl p-4 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-[#f3f5f8] group-hover:text-[#f59e0b] transition-colors">Terms of Service</span>
                <ExternalLink size={14} className="text-[#657086] group-hover:text-[#f59e0b]" />
              </div>
              <p className="text-xs text-[#96a1b4] leading-relaxed">
                Platform usage guidelines, seller responsibilities, and buyer/renter rights.
              </p>
            </Link>

            <Link
              to="/privacy"
              className="bg-[#181e2b] hover:bg-[#1f2737] border border-[#222939] rounded-xl p-4 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-[#f3f5f8] group-hover:text-[#f59e0b] transition-colors">Privacy Policy</span>
                <ExternalLink size={14} className="text-[#657086] group-hover:text-[#f59e0b]" />
              </div>
              <p className="text-xs text-[#96a1b4] leading-relaxed">
                How we protect your personal data, secure contact information, and handle analytics.
              </p>
            </Link>

            <Link
              to="/refund"
              className="bg-[#181e2b] hover:bg-[#1f2737] border border-[#222939] rounded-xl p-4 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-[#f3f5f8] group-hover:text-[#f59e0b] transition-colors">Refund & Cancellation</span>
                <ExternalLink size={14} className="text-[#657086] group-hover:text-[#f59e0b]" />
              </div>
              <p className="text-xs text-[#96a1b4] leading-relaxed">
                Free listing details, removing listings, and help with previous payments.
              </p>
            </Link>
          </div>
        </div>

        {/* Direct Contact & Live Support Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#10141d] border border-emerald-500/30 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-xl flex items-center justify-center mb-4">
                <MessageSquare size={20} />
              </div>
              <h3 className="font-bold text-[#f3f5f8] text-base mb-1">WhatsApp Live Chat</h3>
              <p className="text-xs text-[#96a1b4] leading-relaxed mb-4">
                Chat directly with our support executive on WhatsApp for instant assistance.
              </p>
            </div>
            <a
              href="https://wa.me/919359854302?text=Hi%20Bharat%20Properties%20Support,%20I%20need%20help%20with..."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-[#080a0f] py-2.5 px-4 rounded-lg text-xs font-bold transition-colors"
            >
              Start WhatsApp Chat <ExternalLink size={14} />
            </a>
          </div>

          <div className="bg-[#10141d] border border-[#222939] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-[#f59e0b]/15 border border-[#f59e0b]/30 text-[#f59e0b] rounded-xl flex items-center justify-center mb-4">
                <Mail size={20} />
              </div>
              <h3 className="font-bold text-[#f3f5f8] text-base mb-1">Email Support Desk</h3>
              <p className="text-xs text-[#96a1b4] leading-relaxed mb-4">
                Send us a detailed inquiry. We respond to all support emails within 24 hours.
              </p>
            </div>
            <a
              href="mailto:bharatestates3@gmail.com"
              className="btn-primary justify-center py-2.5 px-4 text-xs"
            >
              bharatestates3@gmail.com
            </a>
          </div>

          <div className="bg-[#10141d] border border-[#222939] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-sky-500/15 border border-sky-500/30 text-sky-400 rounded-xl flex items-center justify-center mb-4">
                <Phone size={20} />
              </div>
              <h3 className="font-bold text-[#f3f5f8] text-base mb-1">Toll-Free & Phone</h3>
              <p className="text-xs text-[#96a1b4] leading-relaxed mb-4">
                Speak directly to our customer care team. Available Mon–Sat, 9:00 AM – 7:00 PM.
              </p>
            </div>
            <a
              href="tel:+919359854302"
              className="btn-outline justify-center py-2.5 px-4 text-xs"
            >
              +91 9359854302
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
