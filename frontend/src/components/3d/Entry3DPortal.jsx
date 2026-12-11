import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Compass, Home, MapPin, ShieldCheck } from 'lucide-react'

const VillaCanvas3D = lazy(() => import('./VillaCanvas3D'))

class CanvasErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

export default function Entry3DPortal({ onComplete }) {
  const [entering, setEntering] = useState(false)
  const [fadingOut, setFadingOut] = useState(false)
  const touchStartY = useRef(null)
  const triggeredRef = useRef(false)

  const triggerEntry = (instant = false) => {
    if (triggeredRef.current) return
    triggeredRef.current = true

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (instant || reducedMotion) {
      setFadingOut(true)
      setTimeout(() => onComplete(), 160)
      return
    }

    setEntering(true)
    setTimeout(() => setFadingOut(true), 380)
    setTimeout(() => onComplete(), 700)
  }

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        triggerEntry(false)
      } else if (e.key === 'Escape') {
        triggerEntry(true)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const handleWheel = (e) => {
    if (e.deltaY > 18) triggerEntry(false)
  }

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches?.[0]?.clientY ?? null
  }

  const handleTouchMove = (e) => {
    if (touchStartY.current == null) return
    const currentY = e.touches?.[0]?.clientY ?? touchStartY.current
    if (touchStartY.current - currentY > 42) {
      triggerEntry(false)
    }
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Bharat Properties Welcome"
      initial={{ opacity: 1 }}
      animate={{ opacity: fadingOut ? 0 : 1 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      className="fixed inset-0 z-[2000] bg-[#05070b] overflow-hidden select-none flex flex-col justify-between"
    >
      {/* Ambient gradient backdrop (visible immediately at 0ms) + async 3D Villa Canvas */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 35%, rgba(59,130,246,0.18), transparent 60%)',
        }}
      >
        <CanvasErrorBoundary>
          <Suspense fallback={null}>
            <VillaCanvas3D entering={entering} />
          </Suspense>
        </CanvasErrorBoundary>
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070b] via-[#05070b]/35 to-[#05070b]/60" />
      </div>

      {/* Top Brand & Skip Header */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-5 pt-5 flex items-center justify-between">
        <div className="inline-flex items-center gap-2.5 bg-[#0e131d]/85 backdrop-blur-md border border-[#20293a] rounded-full pl-2 pr-4 py-1.5">
          <span className="w-7 h-7 rounded-full bg-[#3b82f6] text-white text-xs font-extrabold flex items-center justify-center shadow-lg shadow-[#3b82f6]/40">
            BP
          </span>
          <span className="text-xs font-bold tracking-wide text-[#f4f7fc]">
            Bharat Properties
          </span>
        </div>

        <button
          type="button"
          onClick={() => triggerEntry(true)}
          className="text-xs font-bold text-[#94a3b8] hover:text-[#f4f7fc] bg-[#0e131d]/85 backdrop-blur-md border border-[#20293a] hover:border-[#3b82f6]/60 rounded-full px-4 py-2 transition-colors"
        >
          Skip intro
        </button>
      </header>

      {/* Bottom Property Entrance Content (renders instantaneously, no Suspense wait) */}
      <div className="relative z-10 max-w-4xl w-full mx-auto px-5 pb-10 sm:pb-12 text-center flex flex-col items-center">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: entering ? 0 : 1, y: entering ? -14 : 0 }}
          transition={{ duration: 0.45 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.06] text-[#f4f7fc]"
        >
          Find Your Next
          <br />
          <span className="bg-gradient-to-r from-[#60a5fa] via-[#93c5fd] to-[#f4f7fc] bg-clip-text text-transparent">
            Home in India.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: entering ? 0 : 1, y: entering ? -10 : 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="mt-3.5 max-w-xl text-sm sm:text-base text-[#cbd5e1] leading-relaxed"
        >
          Apartments, luxury villas, plots & commercial properties — verified and direct from owners.
        </motion.p>

        {/* Primary Property Entry CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: entering ? 0 : 1, scale: entering ? 1.05 : 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
          className="mt-6 flex flex-col items-center gap-4"
        >
          <button
            type="button"
            onClick={() => triggerEntry(false)}
            disabled={entering}
            className="group relative inline-flex items-center gap-3 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-extrabold text-sm sm:text-base px-8 py-4 rounded-full shadow-[0_0_40px_rgba(59,130,246,0.45)] hover:shadow-[0_0_55px_rgba(96,165,250,0.65)] transition-all duration-300 active:scale-95"
          >
            <Home size={18} className="text-[#dbeafe]" />
            <span>Explore Properties</span>
            <ArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>

          {/* Property Highlights */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-[#94a3b8]">
            <span className="inline-flex items-center gap-1.5 bg-[#0e131d]/80 border border-[#20293a] rounded-full px-3 py-1">
              <ShieldCheck size={12} className="text-[#60a5fa]" /> Verified Owners
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#0e131d]/80 border border-[#20293a] rounded-full px-3 py-1">
              <MapPin size={12} className="text-[#60a5fa]" /> 5 km Nearby Map
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#0e131d]/80 border border-[#20293a] rounded-full px-3 py-1">
              <Compass size={12} className="text-[#60a5fa]" /> Zero Brokerage
            </span>
          </div>
        </motion.div>

        <p className="mt-5 text-[11px] font-semibold tracking-wider uppercase text-[#64748b]">
          Scroll, swipe up, or tap Explore Properties
        </p>
      </div>
    </motion.div>
  )
}
