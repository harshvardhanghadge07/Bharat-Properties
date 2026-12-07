import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bot,
  Send,
  X,
  Sparkles,
  Building2,
  ChevronRight,
  Calculator,
  RefreshCw,
  MessageSquare,
} from 'lucide-react'
import { aiApi } from '../../services/api'
import { formatPrice } from '../../utils/helpers'

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Namaste! 👋 I am **Bharat AI**, your 24/7 real estate assistant.\n\nAsk me to search properties in any city, calculate loan EMIs, or guide you on posting listings!',
      suggestions: [
        'Properties in Mumbai',
        'Calculate EMI for 50 Lakhs',
        'How to post property?',
        'Properties in Pune',
      ],
    },
  ])

  const chatEndRef = useRef(null)

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) {
      scrollToBottom()
    }
  }, [messages, isOpen])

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
    } catch (err) {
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
        suggestions: [
          'Properties in Mumbai',
          'Calculate EMI for 50 Lakhs',
          'How to post property?',
        ],
      },
    ])
  }

  return (
    <>
      {/* Floating Action Trigger Button */}
      <div className="fixed bottom-5 right-5 z-[999]">
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            aria-label="Open Bharat AI assistant"
            className="group flex items-center gap-2 bg-[#10141d] border border-[#222939] hover:border-[#f59e0b]/50 text-[#f3f5f8] p-3 sm:px-4 sm:py-3 rounded-full shadow-2xl shadow-black/60 relative overflow-hidden"
          >
            <div className="w-7 h-7 rounded-full bg-[#f59e0b] flex items-center justify-center">
              <Bot className="w-5 h-5 text-[#080a0f]" />
            </div>

            <span className="hidden sm:inline text-xs font-bold">
              Ask Bharat AI
            </span>

            <span className="flex h-2.5 w-2.5 relative">
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
          </motion.button>
        )}
      </div>

      {/* Chat Window Popup */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-[calc(100vw-2rem)] sm:w-[400px] h-[560px] max-h-[85vh] bg-[#10141d] rounded-2xl shadow-2xl shadow-black/70 border border-[#222939] z-[9999] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#080a0f] border-b border-[#222939] text-[#f3f5f8] px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#f59e0b] flex items-center justify-center text-[#080a0f]">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-sm leading-none flex items-center gap-1.5">
                    Bharat AI Assistant
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full font-semibold">
                      Online
                    </span>
                  </h3>
                  <p className="text-[11px] text-[#657086] mt-1">Real Estate Intelligence</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={handleClear}
                  title="Clear Chat"
                  className="p-1.5 text-[#96a1b4] hover:text-[#f3f5f8] rounded-lg hover:bg-[#181e2b] transition-colors"
                >
                  <RefreshCw size={15} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-[#96a1b4] hover:text-[#f3f5f8] rounded-lg hover:bg-[#181e2b] transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Messages Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#080a0f]/60 text-sm">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  {/* Sender Bubble */}
                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.sender === 'user'
                        ? 'bg-[#f59e0b] text-[#080a0f] font-semibold rounded-br-sm'
                        : 'bg-[#181e2b] text-[#f3f5f8] border border-[#222939] rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Matched Property Cards Grid */}
                  {msg.properties && msg.properties.length > 0 && (
                    <div className="mt-3 grid grid-cols-1 gap-2 w-full">
                      {msg.properties.map((prop) => (
                        <Link
                          key={prop.id || prop._id}
                          to={`/properties/${prop.id || prop._id}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-3 p-2.5 bg-[#10141d] border border-[#222939] hover:border-[#f59e0b]/50 rounded-xl transition-all group"
                        >
                          <img
                            src={prop.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=200&q=80'}
                            alt={prop.title}
                            className="w-14 h-14 rounded-lg object-contain bg-[#181e2b] flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-xs text-[#f3f5f8] truncate group-hover:text-[#f59e0b]">
                              {prop.title}
                            </h4>
                            <p className="text-[11px] text-[#96a1b4] truncate">
                              {prop.city} • {prop.type}
                            </p>
                            <p className="text-xs font-extrabold text-[#f59e0b] mt-0.5">
                              {formatPrice(prop.price)}
                            </p>
                          </div>
                          <ChevronRight size={16} className="text-[#657086] group-hover:text-[#f59e0b] shrink-0" />
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Quick Action Suggestion Pills */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {msg.suggestions.map((sug, i) => (
                        <button
                          key={i}
                          onClick={() => handleSend(sug)}
                          className="text-[11px] bg-[#10141d] hover:bg-[#181e2b] text-[#96a1b4] hover:text-[#f59e0b] border border-[#222939] hover:border-[#f59e0b]/40 px-2.5 py-1 rounded-full transition-all font-semibold"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {loading && (
                <div className="flex items-center gap-2 bg-[#181e2b] border border-[#222939] p-3 rounded-2xl rounded-bl-sm w-24">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b] animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-[#10141d] border-t border-[#222939] flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Bharat AI..."
                className="flex-1 bg-[#181e2b] border border-[#222939] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#f3f5f8] placeholder:text-[#657086] focus:outline-none focus:border-[#f59e0b] transition-colors"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || loading}
                className="p-2.5 bg-[#f59e0b] hover:bg-[#fbbf24] disabled:opacity-50 text-[#080a0f] rounded-xl transition-all shrink-0"
              >
                <Send size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
