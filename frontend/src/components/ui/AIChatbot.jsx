import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  X,
  ChevronRight,
  RefreshCw,
  Search,
  Map as MapIcon,
  Building2,
  Heart,
  ArrowUp,
  MessageSquare,
  SlidersHorizontal,
  ShieldCheck,
  Plus,
} from 'lucide-react'
import { aiApi } from '../../services/api'
import { formatPrice } from '../../utils/helpers'

const INITIAL_SUGGESTIONS = [
  'Properties in Mumbai',
  'Calculate EMI for 50 Lakhs',
  'How to post property?',
  'Properties in Pune',
]

export default function AIChatbot() {
  const location = useLocation()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [myPropsSheet, setMyPropsSheet] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Namaste! I am **Bharat AI**, your 24/7 real estate assistant.',
      suggestions: INITIAL_SUGGESTIONS,
    },
  ])

  const chatEndRef = useRef(null)

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) scrollToBottom()
  }, [messages, isOpen])

  // Close sheets on route change
  useEffect(() => {
    setMyPropsSheet(false)
  }, [location.pathname])

  const handleSend = async (textToSend) => {
    const query = textToSend || input
    if (!query.trim() || loading) return

    const userMsgId = Date.now().toString()
    const newMessages = [
      ...messages,
      { id: userMsgId, sender: 'user', text: query.trim() },
    ]

    setMessages(newMessages)
    if (!textToSend) setInput('')
    setLoading(true)

    try {
      const res = await aiApi.chat(query.trim())
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: res.replyText || 'I found some information for you:',
          properties: res.properties || [],
          suggestions: res.suggestions || [],
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: "I'm having trouble connecting right now. Please try asking again or visit our Help & Support page.",
          suggestions: ['Try again', 'Help & Support'],
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'ai',
        text: 'Chat history cleared. How can I help you today?',
        suggestions: INITIAL_SUGGESTIONS,
      },
    ])
  }

  const hasStartedChat = messages.length > 1
  const path = location.pathname

  return (
    <>
      {/* ─── Centered Bottom Navigation Dock (matching video UI with Ask Bharat in the middle) ─── */}
      <nav
        aria-label="Quick navigation dock"
        className="fixed bottom-0 left-0 right-0 md:bottom-4 md:left-1/2 md:-translate-x-1/2 md:w-[440px] z-[990] bg-[#0a0e17]/95 backdrop-blur-xl border-t md:border border-[#20293a] md:rounded-2xl shadow-2xl shadow-black/80 px-4 py-2"
      >
        <div className="flex items-center justify-around max-w-md mx-auto relative">
          {/* 1. Home / Feed */}
          <Link
            to="/"
            aria-label="Home feed"
            className={`flex flex-col items-center justify-center w-12 h-10 rounded-xl transition-colors ${
              path === '/' ? 'text-[#60a5fa]' : 'text-[#64748b] hover:text-[#f4f7fc]'
            }`}
          >
            <Search size={20} strokeWidth={path === '/' ? 2.4 : 1.9} />
            <span className="text-[9px] font-bold mt-0.5">Home</span>
          </Link>

          {/* 2. Browse Properties */}
          <Link
            to="/properties"
            aria-label="Browse properties"
            className={`flex flex-col items-center justify-center w-12 h-10 rounded-xl transition-colors ${
              path.startsWith('/properties') ? 'text-[#60a5fa]' : 'text-[#64748b] hover:text-[#f4f7fc]'
            }`}
          >
            <MapIcon size={20} strokeWidth={path.startsWith('/properties') ? 2.4 : 1.9} />
            <span className="text-[9px] font-bold mt-0.5">Explore</span>
          </Link>

          {/* 3. CENTER: Glowing "Ask Bharat" AI Orb Button */}
          <div className="relative -mt-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => { setMyPropsSheet(false); setIsOpen(true) }}
              aria-label="Open Ask Bharat AI assistant"
              className="ask-bharat-orb w-13 h-13 w-[54px] h-[54px] rounded-full bg-gradient-to-b from-[#1e293b] to-[#0b1120] border-2 border-[#3b82f6] flex items-center justify-center text-[#f4f7fc] relative group"
            >
              <span className="absolute inset-1 rounded-full bg-gradient-to-tr from-[#3b82f6]/25 via-[#38bdf8]/15 to-transparent pointer-events-none" />
              <Sparkles size={22} className="text-[#60a5fa] group-hover:text-white transition-colors relative z-10" />
            </motion.button>
            <span className="block text-center text-[9px] font-extrabold text-[#60a5fa] mt-0.5 tracking-wide">
              Ask AI
            </span>
          </div>

          {/* 4. My Properties / List Property Sheet Trigger */}
          <button
            type="button"
            onClick={() => { setIsOpen(false); setMyPropsSheet((v) => !v) }}
            aria-label="My properties and list property"
            className={`flex flex-col items-center justify-center w-12 h-10 rounded-xl transition-colors ${
              path === '/my-listings' || path === '/post-property'
                ? 'text-[#60a5fa]'
                : 'text-[#64748b] hover:text-[#f4f7fc]'
            }`}
          >
            <div className="relative">
              <Building2 size={20} strokeWidth={path === '/my-listings' || path === '/post-property' ? 2.4 : 1.9} />
              <Plus size={10} className="absolute -bottom-0.5 -right-1.5 bg-[#3b82f6] text-white rounded-full p-[1px]" />
            </div>
            <span className="text-[9px] font-bold mt-0.5">List</span>
          </button>

          {/* 5. Saved / Liked Properties */}
          <Link
            to="/favorites"
            aria-label="Saved properties"
            className={`flex flex-col items-center justify-center w-12 h-10 rounded-xl transition-colors ${
              path === '/favorites' ? 'text-[#60a5fa]' : 'text-[#64748b] hover:text-[#f4f7fc]'
            }`}
          >
            <Heart
              size={20}
              strokeWidth={path === '/favorites' ? 2.4 : 1.9}
              className={path === '/favorites' ? 'fill-[#3b82f6] text-[#3b82f6]' : ''}
            />
            <span className="text-[9px] font-bold mt-0.5">Saved</span>
          </Link>
        </div>
      </nav>

      {/* ─── My Properties / List Property Quick Action Sheet (from video 00:40) ─── */}
      <AnimatePresence>
        {myPropsSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMyPropsSheet(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs z-[995] flex items-end sm:items-center justify-center p-4 pb-20 sm:pb-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#0e131d] border border-[#20293a] rounded-2xl p-4 space-y-2 shadow-2xl shadow-black/80"
            >
              <button
                type="button"
                onClick={() => { setMyPropsSheet(false); navigate('/my-listings') }}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-xl bg-[#161d2b]/60 hover:bg-[#161d2b] border border-[#20293a] hover:border-[#3b82f6]/50 text-left transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-[#1e293b] text-[#60a5fa] flex items-center justify-center shrink-0">
                  <Building2 size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#f4f7fc]">My properties</p>
                  <p className="text-xs text-[#94a3b8]">Everything you have listed with us</p>
                </div>
                <ChevronRight size={16} className="text-[#64748b]" />
              </button>

              <button
                type="button"
                onClick={() => { setMyPropsSheet(false); navigate('/post-property') }}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-xl bg-[#3b82f6]/10 hover:bg-[#3b82f6]/20 border border-[#3b82f6]/35 text-left transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-[#3b82f6] text-white flex items-center justify-center shrink-0">
                  <Plus size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#f4f7fc]">List a property</p>
                  <p className="text-xs text-[#94a3b8]">Post your property in a few guided steps</p>
                </div>
                <ChevronRight size={16} className="text-[#60a5fa]" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Centered "Ask Bharat" Modal (matching video 00:35–00:38) ─── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg h-[86vh] max-h-[680px] bg-[#070a10] rounded-3xl shadow-2xl shadow-black/90 border border-[#20293a] flex flex-col overflow-hidden"
            >
              {/* Top Bar */}
              <div className="px-4 py-3.5 border-b border-[#20293a] flex items-center justify-between bg-[#0a0e17]">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Ask Bharat"
                  className="p-2 text-[#94a3b8] hover:text-[#f4f7fc] rounded-full hover:bg-[#161d2b] transition-colors"
                >
                  <X size={18} />
                </button>

                <span className="text-sm font-extrabold tracking-tight text-[#f4f7fc]">
                  Ask Bharat
                </span>

                <button
                  type="button"
                  onClick={handleClear}
                  title="Reset chat"
                  className="p-2 text-[#94a3b8] hover:text-[#f4f7fc] rounded-full hover:bg-[#161d2b] transition-colors"
                >
                  <RefreshCw size={16} />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
                {!hasStartedChat ? (
                  /* Welcome Screen — identical structure to Distresy's Ask modal */
                  <div className="space-y-6">
                    <div className="text-center pt-2">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-b from-[#1e293b] to-[#0b1120] border-2 border-[#3b82f6] shadow-lg shadow-blue-500/30 flex items-center justify-center">
                        <Sparkles size={28} className="text-[#60a5fa]" />
                      </div>
                      <h2 className="text-xl font-extrabold text-[#f4f7fc]">What are you looking for?</h2>
                      <p className="text-xs sm:text-sm text-[#94a3b8] mt-1.5 max-w-sm mx-auto leading-relaxed">
                        Describe the property you want in your own words. Ask Bharat searches live listings and helps you find the closest matches.
                      </p>
                    </div>

                    {/* 3 Feature Highlight Rows */}
                    <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-4 space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#161d2b] border border-[#20293a] flex items-center justify-center text-[#60a5fa] shrink-0">
                          <MessageSquare size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#f4f7fc]">Ask in plain words</p>
                          <p className="text-xs text-[#94a3b8] mt-0.5">City, budget, bedrooms, or property type, in one sentence.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#161d2b] border border-[#20293a] flex items-center justify-center text-[#60a5fa] shrink-0">
                          <SlidersHorizontal size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#f4f7fc]">Refine as you go</p>
                          <p className="text-xs text-[#94a3b8] mt-0.5">Follow up with another question, calculate EMI, or ask for more.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#161d2b] border border-[#20293a] flex items-center justify-center text-[#60a5fa] shrink-0">
                          <ShieldCheck size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#f4f7fc]">Only live listings</p>
                          <p className="text-xs text-[#94a3b8] mt-0.5">Every answer pulls directly from active properties listed here.</p>
                        </div>
                      </div>
                    </div>

                    {/* Starter Prompt Pills */}
                    <div>
                      <p className="text-xs font-semibold text-[#64748b] mb-2.5">Or start with one of these</p>
                      <div className="space-y-2">
                        {INITIAL_SUGGESTIONS.map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => handleSend(sug)}
                            className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#0e131d] hover:bg-[#161d2b] border border-[#20293a] hover:border-[#3b82f6]/50 text-left text-sm font-medium text-[#f4f7fc] transition-all"
                          >
                            <span>{sug}</span>
                            <ChevronRight size={16} className="text-[#64748b]" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Active Chat Messages */
                  <div className="space-y-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                            msg.sender === 'user'
                              ? 'bg-[#3b82f6] text-white font-semibold rounded-br-sm'
                              : 'bg-[#0e131d] text-[#f4f7fc] border border-[#20293a] rounded-bl-sm'
                          }`}
                        >
                          {msg.text}
                        </div>

                        {msg.properties && msg.properties.length > 0 && (
                          <div className="mt-3 grid grid-cols-1 gap-2 w-full">
                            {msg.properties.map((prop) => (
                              <Link
                                key={prop.id || prop._id}
                                to={`/properties/${prop.id || prop._id}`}
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-3 p-2.5 bg-[#0e131d] border border-[#20293a] hover:border-[#3b82f6]/50 rounded-xl transition-all group"
                              >
                                <img
                                  src={prop.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=200&q=80'}
                                  alt={prop.title}
                                  className="w-14 h-14 rounded-lg object-cover bg-[#161d2b] flex-shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-bold text-xs text-[#f4f7fc] truncate group-hover:text-[#60a5fa]">
                                    {prop.title}
                                  </h4>
                                  <p className="text-[11px] text-[#94a3b8] truncate">
                                    {prop.city} • {prop.type}
                                  </p>
                                  <p className="text-xs font-extrabold text-[#60a5fa] mt-0.5">
                                    {formatPrice(prop.price)}
                                  </p>
                                </div>
                                <ChevronRight size={16} className="text-[#64748b] group-hover:text-[#60a5fa] shrink-0" />
                              </Link>
                            ))}
                          </div>
                        )}

                        {msg.suggestions && msg.suggestions.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2.5">
                            {msg.suggestions.map((sug, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => handleSend(sug)}
                                className="text-[11px] bg-[#0e131d] hover:bg-[#161d2b] text-[#94a3b8] hover:text-[#60a5fa] border border-[#20293a] hover:border-[#3b82f6]/40 px-3 py-1.5 rounded-full transition-all font-semibold"
                              >
                                {sug}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}

                    {loading && (
                      <div className="flex items-center gap-2 bg-[#0e131d] border border-[#20293a] p-3 rounded-2xl rounded-bl-sm w-24">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                )}
              </div>

              {/* Bottom Pill Input Bar */}
              <div className="p-3.5 bg-[#0a0e17] border-t border-[#20293a]">
                <div className="flex items-center gap-2 bg-[#101521] border border-[#20293a] focus-within:border-[#3b82f6] rounded-full pl-4 pr-1.5 py-1.5 transition-colors">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder='Try "3BHK flat in Mumbai"...'
                    className="flex-1 bg-transparent text-xs sm:text-sm text-[#f4f7fc] placeholder:text-[#64748b] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSend()}
                    disabled={!input.trim() || loading}
                    aria-label="Send message"
                    className="w-9 h-9 rounded-full bg-[#3b82f6] hover:bg-[#2563eb] disabled:bg-[#1e293b] disabled:text-[#64748b] text-white flex items-center justify-center transition-colors shrink-0"
                  >
                    <ArrowUp size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
