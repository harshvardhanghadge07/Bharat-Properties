import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import PropertyCard3D from '../3d/PropertyCard3D'
import { carouselMove, shouldLoadCarouselImage } from '../../utils/propertyCarousel'

const MAX_DOTS = 7

export default function PropertyCarousel({ properties, total, hasMore, loadingMore, loadMore, loadError }) {
  const railRef = useRef(null)
  const sectionRef = useRef(null)
  const dragState = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false })

  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState(1)
  const [canSlide, setCanSlide] = useState(false)
  const [dragging, setDragging] = useState(false)

  const getStep = (rail) =>
    rail.children[1] ? rail.children[1].offsetLeft - rail.children[0].offsetLeft : rail.clientWidth

  const go = (direction) => {
    const rail = railRef.current
    if (!rail) return
    const maxScroll = rail.scrollWidth - rail.clientWidth
    const step = getStep(rail)
    const { target, requestPage } = carouselMove({
      scrollLeft: rail.scrollLeft,
      maxScroll,
      step,
      direction,
      hasMore,
      loadingMore,
      loadError,
    })
    if (requestPage) loadMore()
    rail.scrollTo({
      left: target,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  useEffect(() => {
    if (!sectionRef.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 })
    observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const updateSlideCapability = () => setCanSlide(rail.scrollWidth > rail.clientWidth + 2)
    const observer = new ResizeObserver(updateSlideCapability)
    observer.observe(rail)
    updateSlideCapability()
    return () => observer.disconnect()
  }, [properties.length])

  // Fetch the next API page when user swipes close to the loaded tail
  useEffect(() => {
    if (visible && hasMore && !loadingMore && !loadError && position + 6 >= properties.length) {
      loadMore()
    }
  }, [visible, hasMore, loadingMore, loadError, position, properties.length, loadMore])

  const updatePosition = () => {
    const rail = railRef.current
    if (!rail) return
    const step = getStep(rail) || 1
    setPosition(Math.min(properties.length, Math.max(1, Math.round(rail.scrollLeft / step) + 1)))
  }

  const handleMouseDown = (e) => {
    const rail = railRef.current
    if (!rail || e.button !== 0 || e.target.closest('button')) return
    dragState.current = {
      active: true,
      startX: e.pageX - rail.offsetLeft,
      startScrollLeft: rail.scrollLeft,
      moved: false,
    }
    setDragging(true)
  }

  const handleMouseMove = (e) => {
    const rail = railRef.current
    if (!dragState.current.active || !rail) return
    const x = e.pageX - rail.offsetLeft
    const delta = x - dragState.current.startX
    if (Math.abs(delta) > 6) dragState.current.moved = true
    if (dragState.current.moved) {
      e.preventDefault()
      rail.scrollLeft = dragState.current.startScrollLeft - delta
    }
  }

  const stopDrag = () => {
    if (!dragState.current.active) return
    dragState.current.active = false
    setDragging(false)
    setTimeout(() => {
      dragState.current.moved = false
    }, 40)
  }

  const handleClickCapture = (e) => {
    if (dragState.current.moved) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  // Dot indicators matching the swipeable slider UI (active blue pill + subtle dots)
  const dotCount = Math.min(properties.length, MAX_DOTS)
  const activeDotIndex =
    dotCount <= 1 || properties.length <= 1
      ? 0
      : properties.length <= MAX_DOTS
      ? position - 1
      : Math.min(dotCount - 1, Math.round(((position - 1) / (properties.length - 1)) * (dotCount - 1)))

  const scrollToDot = (dotIdx) => {
    const rail = railRef.current
    if (!rail || dotCount <= 1) return
    const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth)
    const step = getStep(rail)
    const target =
      properties.length <= MAX_DOTS
        ? Math.min(maxScroll, dotIdx * step)
        : Math.round((dotIdx / (dotCount - 1)) * maxScroll)
    rail.scrollTo({
      left: target,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  return (
    <div
      ref={sectionRef}
      className="estate-carousel relative group"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured properties slider"
    >
      {/* Subtle desktop side navigation arrows (appear on hover, no auto-loop controls) */}
      {canSlide && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous property"
            className="hidden md:flex opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity items-center justify-center w-9 h-9 rounded-full bg-[#0e131d]/90 border border-[#20293a] hover:border-[#3b82f6] text-[#f4f7fc] shadow-xl absolute -left-3 top-[42%] -translate-y-1/2 z-20"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next property"
            className="hidden md:flex opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity items-center justify-center w-9 h-9 rounded-full bg-[#0e131d]/90 border border-[#20293a] hover:border-[#3b82f6] text-[#f4f7fc] shadow-xl absolute -right-3 top-[42%] -translate-y-1/2 z-20"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* Horizontal swipe / drag sliding rail */}
      <div
        ref={railRef}
        className={`estate-carousel-rail select-none ${dragging ? 'cursor-grabbing !snap-none' : 'cursor-grab'}`}
        onScroll={updatePosition}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={handleClickCapture}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            go(event.key === 'ArrowRight' ? 1 : -1)
          }
        }}
        tabIndex={0}
        aria-label="Swipe left or right to browse properties"
      >
        {properties.map((property, index) => (
          <div
            className="estate-carousel-slide"
            key={property.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${total}`}
          >
            <PropertyCard3D
              property={property}
              uniform
              imageLoading={shouldLoadCarouselImage(index, position, visible) ? 'eager' : 'lazy'}
            />
          </div>
        ))}
      </div>

      {/* Centered pill-dot indicators below cards (matching uploaded video) */}
      {dotCount > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-2.5" aria-label="Slide indicators">
          {Array.from({ length: dotCount }, (_, idx) => {
            const active = idx === activeDotIndex
            return (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToDot(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={active ? 'true' : undefined}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  active ? 'w-5 bg-[#3b82f6]' : 'w-1.5 bg-[#20293a] hover:bg-[#64748b]'
                }`}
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
