import { normalizeWhatsApp, getPropertyConfig, DETAIL_FIELDS } from '../utils/propertyFields'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { MapPin, BedDouble, Bath, Maximize2, Phone, Mail, Share2, Heart, CheckCircle2, MessageCircle, X } from 'lucide-react'
import { propertyApi, inquiryApi } from '../services/api'
import { formatPrice, formatArea, TYPE_COLORS, STATUS_COLORS, TYPE_LABELS } from '../utils/helpers'
import Skeleton from '../components/ui/Skeleton'
import EMICalculator from '../components/ui/EMICalculator'
import SimilarProperties from '../components/ui/SimilarProperties'
import useSEO from '../hooks/useSEO'
import { useAuthStore } from '../store/useAuthStore'
import VerifiedBadge from '../components/ui/VerifiedBadge'
import PropertyImage from '../components/ui/PropertyImage'
import { trackEvent } from '../utils/analytics'

export default function PropertyDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, isFavorite, toggleFavorite } = useAuthStore()
  const [imgIdx, setImgIdx]     = useState(0)
  const [isViewerOpen, setIsViewerOpen] = useState(false)
  const [submitted, setSubmitted] = useState(null)
  const [form, setForm]         = useState({ name: '', email: '', phone: '', message: 'I am interested in this property. Please contact me.' })
  const galleryDragRef = useRef(false)
  const viewerDragRef = useRef(false)
  const wheelLockRef = useRef(0)

  const { data: property, isLoading, isError, refetch } = useQuery({
    queryKey: ['property', id],
    queryFn: ({ signal }) => propertyApi.getOne(id, { signal }),
  })

  useSEO({
    title: property ? `${property.title} — ${formatPrice(property.price)} | Bharat Properties` : undefined,
    description: property
      ? `${property.bedrooms ? property.bedrooms + ' BHK ' : ''}${(TYPE_LABELS[property.type] || 'Property')} in ${property.location}, ${property.city}. ${formatArea(property.areaSqft)} — ${formatPrice(property.price)}.`
      : undefined,
    image: property?.images?.[0],
    url: property ? `${window.location.origin}/properties/${property.id}` : undefined,
    jsonLd: property ? {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'RealEstateListing',
          name: property.title,
          description: `${property.bedrooms ? property.bedrooms + ' BHK ' : ''}${(TYPE_LABELS[property.type] || 'Property')} in ${property.location}, ${property.city}.`,
          url: `${window.location.origin}/properties/${property.id}`,
          image: property.images?.[0],
          offers: {
            '@type': 'Offer',
            price: Number(property.price) || 0,
            priceCurrency: 'INR',
            availability: property.status === 'SOLD' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
          },
          address: {
            '@type': 'PostalAddress',
            streetAddress: property.location,
            addressLocality: property.city,
            addressRegion: property.state,
            postalCode: property.pincode || undefined,
            addressCountry: 'IN',
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Properties', item: `${window.location.origin}/properties` },
            { '@type': 'ListItem', position: 3, name: property.title, item: `${window.location.origin}/properties/${property.id}` },
          ],
        },
      ],
    } : undefined,
  })

  useEffect(() => {
    if (property?.id) {
      trackEvent('property_view', { propertyId: property.id, city: property.city || '' })
    }
  }, [property?.id, property?.city])

  const imageCount = property?.images?.length || 1
  useEffect(() => {
    if (!isViewerOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setIsViewerOpen(false)
      } else if (e.key === 'ArrowRight' && imageCount > 1) {
        setImgIdx((i) => (i + 1) % imageCount)
      } else if (e.key === 'ArrowLeft' && imageCount > 1) {
        setImgIdx((i) => (i - 1 + imageCount) % imageCount)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [isViewerOpen, imageCount])

  const inquiryMutation = useMutation({
    mutationFn: (data) => inquiryApi.create(data),
    onSuccess: (result, variables) => {
      setSubmitted({ ...result, propertyId: variables.propertyId })
      trackEvent('inquiry', { propertyId: variables.propertyId, city: property?.city || '' })
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    inquiryMutation.mutate({ ...form, propertyId: id })
  }

  if (isLoading) return (
    <div className="pt-20 max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8 bg-[#05070b] min-h-screen">
      <div className="lg:col-span-2 space-y-4">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  )

  if (isError) return <div className="pt-28 pb-16 text-center text-[#94a3b8] bg-[#05070b] min-h-screen" role="status"><p>We couldn’t load this property. Please try again.</p><button onClick={() => refetch()} className="btn-primary mt-4">Try again</button></div>
  if (!property) return <div className="pt-28 text-center text-[#94a3b8] bg-[#05070b] min-h-screen">Property not found</div>

  const liked = isFavorite(property.id)
  const handleLike = () => {
    if (!isAuthenticated) { navigate('/login'); return }
    toggleFavorite(property.id).catch(() => {})
  }

  const images = property.images?.length ? property.images : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800']

  const goToImage = (nextIdx) => {
    if (!images.length) return
    setImgIdx((nextIdx + images.length) % images.length)
  }

  const handleGalleryDragEnd = (_event, info) => {
    setTimeout(() => { galleryDragRef.current = false }, 50)
    if (images.length <= 1) return
    if (info.offset.x < -55 || info.velocity.x < -300) {
      goToImage(imgIdx + 1)
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      goToImage(imgIdx - 1)
    }
  }

  const handleViewerDragEnd = (_event, info) => {
    setTimeout(() => { viewerDragRef.current = false }, 50)
    if (images.length <= 1) return
    if (info.offset.x < -55 || info.velocity.x < -300) {
      goToImage(imgIdx + 1)
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      goToImage(imgIdx - 1)
    }
  }

  const handleSlideWheel = (e) => {
    if (images.length <= 1) return
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 18) return
    const now = Date.now()
    if (now - wheelLockRef.current < 260) return
    wheelLockRef.current = now
    goToImage(imgIdx + (e.deltaX > 0 ? 1 : -1))
  }

  const ownerPhone = normalizeWhatsApp(property.owner?.phone || '')
  const whatsappNumber = normalizeWhatsApp(property.whatsappNumber || '')
  const propertyConfig = getPropertyConfig(property.type)

  const whatsappMessage = encodeURIComponent(
    `Hi, I'm interested in "${property.title}" (${property.location}, ${property.city}) listed at ${formatPrice(property.price)}. Is it still available? ${window.location.origin}/properties/${id}`
  )
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  const isRealApiKey = mapsApiKey && !mapsApiKey.includes('AIzaSyDwPxG') && mapsApiKey.length > 20
  const hasMapPin = Number.isFinite(property.lat) && Number.isFinite(property.lng)
  const mapQuery = hasMapPin
    ? `${property.lat},${property.lng}`
    : encodeURIComponent(`${property.location}, ${property.city}, ${property.state}`)
  const mapEmbedUrl = isRealApiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${mapsApiKey}&q=${mapQuery}`
    : `https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`
  const mapDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`

  return (
    <div className="pt-16 bg-[#05070b] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#64748b] mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-[#3b82f6]">Home</Link> /
          <Link to="/properties" className="hover:text-[#3b82f6]">Properties</Link> /
          <span className="text-[#f4f7fc] font-semibold truncate">{property.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Gallery + Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Gallery — Universal swipe/drag/trackpad slider (no arrow buttons) */}
            <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl overflow-hidden">
              <div
                className="relative w-full bg-[#080c15] overflow-hidden select-none"
                onWheel={handleSlideWheel}
                onDragStartCapture={(e) => e.preventDefault()}
              >
                <motion.div
                  className={`flex w-full ${images.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
                  style={{ touchAction: 'pan-y' }}
                  animate={{ x: `-${imgIdx * 100}%` }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.85 }}
                  drag={images.length > 1 ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  dragMomentum={false}
                  onDragStart={() => { galleryDragRef.current = true }}
                  onDragEnd={handleGalleryDragEnd}
                >
                  {images.map((src, i) => (
                    <div
                      key={i}
                      className="w-full shrink-0 flex items-center justify-center bg-[#080c15]"
                    >
                      <PropertyImage
                        src={src}
                        alt={`${property.title} - photo ${i + 1}`}
                        width={1280}
                        widths={[640, 960, 1280, 1920]}
                        sizes="(max-width: 1024px) 100vw, 850px"
                        loading={i === 0 ? 'eager' : 'lazy'}
                        fetchPriority={i === 0 ? 'high' : undefined}
                        placeholderHeight={260}
                        className="w-full max-h-[520px] h-auto object-contain block cursor-pointer"
                        onClick={() => {
                          if (!galleryDragRef.current) setIsViewerOpen(true)
                        }}
                      />
                    </div>
                  ))}
                </motion.div>

                {/* Animated pill-dot indicators + slide counter */}
                {images.length > 1 && (
                  <>
                    <div className="absolute bottom-3 right-3 bg-[#05070b]/70 backdrop-blur-md border border-white/10 text-[#f4f7fc] text-[11px] font-bold px-2.5 py-1 rounded-full tabular-nums">
                      {imgIdx + 1} / {images.length}
                    </div>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#05070b]/55 backdrop-blur-md px-2.5 py-1.5 rounded-full">
                      {images.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setImgIdx(i)}
                          aria-label={`Go to photo ${i + 1}`}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            i === imgIdx ? 'w-5 bg-[#3b82f6]' : 'w-1.5 bg-white/45 hover:bg-white/75'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <span className={`badge backdrop-blur-md ${TYPE_COLORS[property.type]}`}>{TYPE_LABELS[property.type] || property.type}</span>
                  {property.featured && <span className="badge bg-[#3b82f6] text-white">Featured</span>}
                  <span className={`badge backdrop-blur-md ${STATUS_COLORS[property.status] || 'bg-[#161d2b] text-[#94a3b8]'}`}>{property.status === 'ACTIVE' ? 'For sale' : property.status === 'SOLD' ? 'Sold' : 'Archived'}</span>
                </div>
                {/* Action buttons */}
                <div className="absolute top-4 right-4 flex gap-2">
                  <button onClick={handleLike} className="w-9 h-9 bg-[#05070b]/80 border border-white/15 rounded-full flex items-center justify-center backdrop-blur-md hover:bg-[#161d2b]">
                    <Heart size={16} className={liked ? 'fill-[#3b82f6] text-[#3b82f6]' : 'text-[#f4f7fc]'} />
                  </button>
                  <button onClick={() => navigator.share?.({ title: property.title, url: window.location.href })}
                    className="w-9 h-9 bg-[#05070b]/80 border border-white/15 rounded-full flex items-center justify-center backdrop-blur-md hover:bg-[#161d2b]">
                    <Share2 size={16} className="text-[#f4f7fc]" />
                  </button>
                </div>
              </div>
              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto border-t border-[#20293a]">
                  {images.map((img, i) => (
                    <button key={i} onClick={() => setImgIdx(i)}
                      className={`shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-colors ${i === imgIdx ? 'border-[#3b82f6]' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                      <PropertyImage src={img} alt="" width={160} widths={[80, 160, 240]} sizes="80px" placeholderHeight={0} className="w-full h-full object-contain bg-[#161d2b]" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info card */}
            <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-6">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-3xl font-extrabold text-[#3b82f6]">{formatPrice(property.price)}</p>
                  <p className="text-[#64748b] text-xs font-semibold mt-0.5">
                    ₹{Math.round(property.price / property.areaSqft).toLocaleString('en-IN')} /sq.ft
                  </p>
                </div>
              </div>
              <h1 className="text-xl md:text-2xl font-extrabold text-[#f4f7fc] mb-2">{property.title}</h1>
              <div className="flex items-center gap-1.5 text-[#94a3b8] text-sm mb-5">
                <MapPin size={14} className="text-[#3b82f6]" />{property.location}, {property.city}, {property.state}
              </div>

              {/* Specs row */}
              <div className="flex flex-wrap gap-6 py-4 border-y border-[#20293a] mb-5">
                {propertyConfig.bedrooms && property.bedrooms != null && (
                  <div className="flex items-center gap-2.5">
                    <BedDouble size={20} className="text-[#3b82f6]" />
                    <div><div className="font-bold text-[#f4f7fc]">{property.bedrooms}</div><div className="text-xs text-[#64748b]">Bedrooms</div></div>
                  </div>
                )}
                {propertyConfig.bathrooms && property.bathrooms != null && (
                  <div className="flex items-center gap-2.5">
                    <Bath size={20} className="text-[#3b82f6]" />
                    <div><div className="font-bold text-[#f4f7fc]">{property.bathrooms}</div><div className="text-xs text-[#64748b]">Bathrooms</div></div>
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <Maximize2 size={20} className="text-[#3b82f6]" />
                  <div><div className="font-bold text-[#f4f7fc]">{formatArea(property.areaSqft)}</div><div className="text-xs text-[#64748b]">{propertyConfig.areaLabel.replace(' (sq.ft)', '')}</div></div>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                {propertyConfig.details.filter((key) => property.details?.[key] != null && property.details[key] !== '').map((key) => (
                  <div key={key} className="rounded-xl bg-[#161d2b] border border-[#20293a] p-3"><dt className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">{DETAIL_FIELDS[key].label}</dt><dd className="text-sm font-semibold text-[#f4f7fc] mt-1">{property.details[key]}</dd></div>
                ))}
              </dl>
              <h2 className="font-bold text-[#f4f7fc] mb-2">Description</h2>
              <p className="text-[#94a3b8] text-sm leading-relaxed">{property.description}</p>
            </div>

            {/* EMI Calculator */}
            <EMICalculator price={property.price} />

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-6">
                <h2 className="font-bold text-[#f4f7fc] mb-4">Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.amenities.map((a) => (
                    <div key={a} className="flex items-center gap-2 text-sm text-[#94a3b8]">
                      <CheckCircle2 size={16} className="text-[#3b82f6] shrink-0" />{a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location — Google Map */}
            <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-[#f4f7fc]">Location</h2>
                <a
                  href={mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#3b82f6] font-semibold hover:text-[#60a5fa] flex items-center gap-1"
                >
                  Get Directions <MapPin size={12} />
                </a>
              </div>
              <div className="rounded-xl overflow-hidden border border-[#20293a] h-72">
                <iframe
                  title="Property location map"
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  style={{ border: 0 }}
                  src={mapEmbedUrl}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <p className="text-xs text-[#64748b] mt-2 flex items-center gap-1">
                <MapPin size={12} /> {property.location}, {property.city}, {property.state}
              </p>
            </div>
          </div>

        {/* Right: Contact form */}
          <div className="space-y-4">
            {property.owner?.name && (
              <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748b] mb-1">Listed by</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-bold text-[#f4f7fc]">{property.owner.name}</p>
                  {(property.owner.emailVerified || property.owner.phoneVerified) && <VerifiedBadge size="md" />}
                </div>
              </div>
            )}
            <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-6 sticky top-24">
              <h3 className="font-extrabold text-[#f4f7fc] mb-4">Contact Lister</h3>
              {submitted?.propertyId === id ? (
                <div className="text-center py-8">
                  <CheckCircle2 size={48} className="text-emerald-400 mx-auto mb-3" />
                  <p className="font-bold text-[#f4f7fc]">{submitted.emailDelivered ? 'Inquiry sent to the lister!' : 'Inquiry saved'}</p>
                  <p className="text-sm text-[#94a3b8] mt-1">{submitted.emailDelivered ? 'Your inquiry was emailed to the listing owner. They can reply directly to you.' : 'We could not email the lister right now. Please use their WhatsApp or phone contact if available.'}</p>
                </div>
              ) : (
                <form id="lister-inquiry" onSubmit={handleSubmit} className="space-y-3">
                  <p className="text-xs text-[#94a3b8]">Your message goes directly to the lister’s account email.</p>
                  {inquiryMutation.isError && <p role="alert" className="text-sm text-rose-400">{inquiryMutation.error?.error || 'Could not send your inquiry. Please try again.'}</p>}
                  <input required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})}
                    className="input-field" placeholder="Your Name" />
                  <input required type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})}
                    className="input-field" placeholder="Email Address" />
                  <input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})}
                    className="input-field" placeholder="Phone Number" />
                  <textarea rows={3} value={form.message} onChange={(e) => setForm({...form, message: e.target.value})}
                    className="input-field resize-none" />
                  <button type="submit" disabled={inquiryMutation.isPending}
                    className="btn-primary w-full justify-center">
                    {inquiryMutation.isPending ? 'Sending...' : 'Send Inquiry'}
                  </button>
                </form>
              )}

              {/* WhatsApp inquiry */}
              {whatsappNumber ? <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { propertyId: property.id, city: property.city || '' })}
                className="mt-3 w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5a] text-[#05070b] font-bold py-3 rounded-lg transition-colors text-sm"
              >
                <MessageCircle size={17} /> Chat on WhatsApp
              </a> : <p className="mt-3 text-xs text-[#64748b]">The lister has not added a WhatsApp number.</p>}

              {/* Phone */}
              <div className="mt-4 pt-4 border-t border-[#20293a] flex flex-col gap-2">
                {ownerPhone && <a href={`tel:+${ownerPhone}`} className="flex items-center gap-2 text-sm text-[#94a3b8] hover:text-[#3b82f6] transition-colors">
                  <Phone size={15} className="text-[#3b82f6]" /> +{ownerPhone}
                </a>}
                <p className="flex items-center gap-2 text-xs text-[#64748b]"><Mail size={15} className="text-[#3b82f6]" /> Email inquiries use the lister’s login email.</p>
              </div>
            </div>
          </div>
        </div>

        <SimilarProperties property={property} />
      </div>

      {/* Full-screen Swipeable Image Viewer (portaled to body with solid black backdrop) */}
      {isViewerOpen && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${property.title} photos`}
          className="fixed inset-0 z-[9999] bg-black overflow-hidden select-none"
          style={{ backgroundColor: '#000000' }}
          onWheel={handleSlideWheel}
          onDragStartCapture={(e) => e.preventDefault()}
        >
          {/* Top bar: counter + close */}
          <div className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between px-4 sm:px-6 py-4 pointer-events-none">
            {images.length > 1 ? (
              <span className="pointer-events-auto bg-white/10 backdrop-blur-md border border-white/15 text-white text-xs font-bold px-3 py-1.5 rounded-full tabular-nums">
                {imgIdx + 1} / {images.length}
              </span>
            ) : <span />}
            <button
              type="button"
              onClick={() => setIsViewerOpen(false)}
              aria-label="Close fullscreen viewer"
              className="pointer-events-auto text-white/90 hover:text-white transition-colors p-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20"
            >
              <X size={22} />
            </button>
          </div>

          {/* 1-photo-at-a-time fullscreen slide track */}
          <div className="w-full h-full overflow-hidden">
            <motion.div
              className={`flex w-full h-full ${images.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
              style={{ touchAction: 'pan-y' }}
              animate={{ x: `-${imgIdx * 100}%` }}
              transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.85 }}
              drag={images.length > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              dragMomentum={false}
              onDragStart={() => { viewerDragRef.current = true }}
              onDragEnd={handleViewerDragEnd}
            >
              {images.map((src, i) => (
                <div
                  key={i}
                  className="w-full h-full shrink-0 flex items-center justify-center px-3 sm:px-10 pt-16 pb-20"
                  onClick={(e) => {
                    if (e.target === e.currentTarget && !viewerDragRef.current) setIsViewerOpen(false)
                  }}
                >
                  <img
                    src={src}
                    alt={`${property.title} - photo ${i + 1}`}
                    draggable={false}
                    className="max-h-full max-w-full w-auto h-auto object-contain rounded-xl"
                  />
                </div>
              ))}
            </motion.div>
          </div>

          {/* Bottom pill-dot indicators & subtle gesture hint */}
          {images.length > 1 && (
            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
              <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md border border-white/20 px-3 py-2 rounded-full">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    aria-label={`Go to photo ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === imgIdx ? 'w-6 bg-[#3b82f6]' : 'w-1.5 bg-white/45 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[10px] font-semibold tracking-wider uppercase text-white/50">
                Swipe, drag, or use arrow keys
              </span>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  )
}
