import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import PropertyCard3D from '../3d/PropertyCard3D'
import { shouldLoadCarouselImage } from '../../utils/propertyCarousel'

const GAP = 16
const MAX_DOTS = 7

function getSlideWidth(viewportWidth, count) {
  if (!viewportWidth) return 320
  if (count <= 1) return viewportWidth < 640 ? viewportWidth : Math.min(500, viewportWidth)
  if (viewportWidth < 640) return Math.round(viewportWidth * 0.88)
  if (viewportWidth < 1024) return Math.round(Math.min(440, viewportWidth * 0.62))
  return Math.round(Math.min(500, viewportWidth * 0.45))
}

export default function PropertyCarousel({ properties, total, hasMore, loadingMore, loadMore, loadError }) {
  const sectionRef = useRef(null)
  const viewportRef = useRef(null)
  const draggingRef = useRef(false)
  const wheelLockRef = useRef(0)

  const [visible, setVisible] = useState(false)
  const [viewportWidth, setViewportWidth] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(mq.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  useEffect(() => {
    if (!sectionRef.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.12 })
    observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const measure = () => setViewportWidth(el.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const slideWidth = getSlideWidth(viewportWidth, properties.length)
  const step = slideWidth + GAP
  const totalTrackWidth =
    properties.length * slideWidth + Math.max(0, properties.length - 1) * GAP
  const maxScroll = Math.max(0, totalTrackWidth - viewportWidth)
  const minX = -maxScroll
  const maxIndex =
    properties.length <= 1 || maxScroll <= 2 || step <= 0
      ? 0
      : Math.min(properties.length - 1, Math.ceil(maxScroll / step))

  const canSlide = maxIndex > 0

  useEffect(() => {
    setActiveIndex((prev) => Math.max(0, Math.min(prev, maxIndex)))
  }, [maxIndex])

  // Prefetch next page cleanly as the user slides toward the tail
  useEffect(() => {
    if (visible && hasMore && !loadingMore && !loadError && activeIndex + 6 >= properties.length) {
      loadMore()
    }
  }, [visible, hasMore, loadingMore, loadError, activeIndex, properties.length, loadMore])

  const goTo = useCallback(
    (nextIdx) => {
      const clamped = Math.max(0, Math.min(nextIdx, maxIndex))
      setActiveIndex(clamped)
      if (clamped >= maxIndex - 1 && hasMore && !loadingMore && !loadError) {
        loadMore()
      }
    },
    [maxIndex, hasMore, loadingMore, loadError, loadMore]
  )

  const targetX = maxIndex === 0 ? 0 : Math.max(minX, Math.min(0, -activeIndex * step))

  const handleDragStart = () => {
    draggingRef.current = true
    setIsDragging(true)
  }

  const handleDragEnd = (_event, info) => {
    setIsDragging(false)
    setTimeout(() => {
      draggingRef.current = false
    }, 60)

    if (!canSlide) return

    const threshold = Math.min(90, slideWidth * 0.22)
    const { offset, velocity } = info

    if (offset.x < -threshold || velocity.x < -300) {
      const jump = Math.max(1, Math.round(Math.abs(offset.x) / step))
      goTo(activeIndex + jump)
    } else if (offset.x > threshold || velocity.x > 300) {
      const jump = Math.max(1, Math.round(Math.abs(offset.x) / step))
      goTo(activeIndex - jump)
    }
  }

  const handleClickCapture = (e) => {
    if (draggingRef.current) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  const handleWheel = (e) => {
    if (!canSlide) return
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 18) return
    const now = Date.now()
    if (now - wheelLockRef.current < 280) return
    wheelLockRef.current = now
    goTo(activeIndex + (e.deltaX > 0 ? 1 : -1))
  }

  // Sliding pill-dot window so every single swipe updates the active dot dynamically
  const totalStops = maxIndex + 1
  const visibleDotCount = Math.min(totalStops, MAX_DOTS)
  const windowStart =
    totalStops <= MAX_DOTS
      ? 0
      : Math.max(0, Math.min(totalStops - MAX_DOTS, activeIndex - Math.floor(MAX_DOTS / 2)))

  const slideTransition = reducedMotion
    ? { duration: 0 }
    : { type: 'spring', stiffness: 320, damping: 32, mass: 0.85 }

  return (
    <div
      ref={sectionRef}
      className="estate-carousel relative group"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured properties dynamic slider"
    >
      {/* Desktop hover chevrons */}
      {canSlide && (
        <>
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous property"
            className="hidden md:flex opacity-0 group-hover:opacity-100 focus:opacity-100 disabled:opacity-0 transition-opacity items-center justify-center w-9 h-9 rounded-full bg-[#0e131d]/95 border border-[#20293a] hover:border-[#3b82f6] text-[#f4f7fc] shadow-xl absolute -left-3 top-[42%] -translate-y-1/2 z-20"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            disabled={activeIndex >= maxIndex}
            aria-label="Next property"
            className="hidden md:flex opacity-0 group-hover:opacity-100 focus:opacity-100 disabled:opacity-0 transition-opacity items-center justify-center w-9 h-9 rounded-full bg-[#0e131d]/95 border border-[#20293a] hover:border-[#3b82f6] text-[#f4f7fc] shadow-xl absolute -right-3 top-[42%] -translate-y-1/2 z-20"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* Viewport & spring-physics draggable horizontal track */}
      <div
        ref={viewportRef}
        className="overflow-hidden py-1 -my-1 focus:outline-none"
        tabIndex={0}
        onWheel={handleWheel}
        onDragStartCapture={(e) => e.preventDefault()}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            goTo(activeIndex + 1)
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault()
            goTo(activeIndex - 1)
          }
        }}
        aria-label="Swipe or drag horizontally to browse featured properties"
      >
        <motion.div
          className={`flex items-stretch select-none ${
            canSlide ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
          }`}
          style={{ gap: `${GAP}px`, touchAction: 'pan-y' }}
          drag={canSlide ? 'x' : false}
          dragConstraints={{ left: minX, right: 0 }}
          dragElastic={0.14}
          dragMomentum={false}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onClickCapture={handleClickCapture}
          animate={{ x: targetX }}
          transition={slideTransition}
        >
          {properties.map((property, index) => {
            const inPrimaryFocus =
              viewportWidth >= 1024
                ? index === activeIndex || index === activeIndex + 1
                : index === activeIndex
            return (
              <motion.div
                key={property.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${total}`}
                style={{ width: `${slideWidth}px`, flex: `0 0 ${slideWidth}px` }}
                animate={{
                  scale: !canSlide || inPrimaryFocus ? 1 : 0.96,
                  opacity: !canSlide || inPrimaryFocus ? 1 : 0.84,
                }}
                transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
              >
                <PropertyCard3D
                  property={property}
                  uniform
                  imageLoading={shouldLoadCarouselImage(index, activeIndex + 1, visible) ? 'eager' : 'lazy'}
                />
              </motion.div>
            )
          })}
        </motion.div>
      </div>

      {/* Dynamic pill-dot pagination matching the uploaded UI */}
      {visibleDotCount > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-3" aria-label="Slide indicators">
          {Array.from({ length: visibleDotCount }, (_, i) => {
            const stopIndex = windowStart + i
            const active = stopIndex === activeIndex
            const isOverflowEdge =
              (i === 0 && windowStart > 0) ||
              (i === visibleDotCount - 1 && windowStart + visibleDotCount < totalStops)
            return (
              <motion.button
                key={stopIndex}
                type="button"
                onClick={() => goTo(stopIndex)}
                aria-label={`Go to slide ${stopIndex + 1}`}
                aria-current={active ? 'true' : undefined}
                animate={{
                  width: active ? 24 : 7,
                  scale: isOverflowEdge && !active ? 0.72 : 1,
                  backgroundColor: active ? '#3b82f6' : '#20293a',
                }}
                whileHover={!active ? { backgroundColor: '#64748b' } : undefined}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                className="h-1.5 rounded-full cursor-pointer"
              />
            )
          })}
        </div>
      )}

      {loadingMore && <p role="status" className="text-xs text-[#94a3b8] mt-2 text-center">Loading more properties…</p>}
      {loadError && (
        <div role="status" className="text-xs text-[#94a3b8] mt-2 text-center">
          Couldn’t load more listings.{' '}
          <button type="button" onClick={() => loadMore()} disabled={loadingMore} className="underline text-[#3b82f6]">
            Try again
          </button>
        </div>
      )}
    </div>
  )
}
