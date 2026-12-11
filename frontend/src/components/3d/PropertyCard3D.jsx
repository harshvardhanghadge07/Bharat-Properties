import { useState } from 'react'
import { formatPrice, formatArea, TYPE_LABELS } from '../../utils/helpers'
import { BedDouble, Bath, Maximize2, MapPin, Heart, ArrowUpRight, BadgeCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/useAuthStore'
import PropertyImage from '../ui/PropertyImage'
import { propertyImageUrl } from '../../utils/propertyImages'
import { getPropertyConfig } from '../../utils/propertyFields'

export default function PropertyCard3D({ property, uniform = false, imageLoading = 'lazy' }) {
  const navigate = useNavigate()
  const config = getPropertyConfig(property.type)
  const { isAuthenticated, isFavorite, toggleFavorite } = useAuthStore()
  const [favoriteError, setFavoriteError] = useState('')
  const [saving, setSaving] = useState(false)
  const liked = isFavorite(property.id)
  const img = property.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&auto=format'
  const isVerified = Boolean(property.owner?.emailVerified || property.owner?.phoneVerified)

  const handleLike = async () => {
    if (!isAuthenticated) { navigate('/login'); return }
    setSaving(true)
    setFavoriteError('')
    try { await toggleFavorite(property.id) } catch { setFavoriteError('Could not update your favorites. Please try again.') }
    finally { setSaving(false) }
  }

  return (
    <article className={`estate-property-card${uniform ? ' estate-property-card--uniform' : ''}`}>
      <div className="estate-property-image">
        <Link to={`/properties/${property.id}`} aria-label={`View ${property.title}`}>
          {/* Soft ambient fill so portrait/square uploads blend cleanly inside the uniform frame */}
          <img
            src={propertyImageUrl(img, 640)}
            alt=""
            aria-hidden="true"
            loading={imageLoading}
            onError={(e) => { e.currentTarget.style.display = 'none' }}
            className="estate-property-backdrop"
          />
          <PropertyImage
            src={img}
            alt={property.title}
            loading={imageLoading}
            placeholderHeight={0}
            className="estate-property-photo"
            sizes={uniform ? '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw' : undefined}
          />
        </Link>
        <div className="estate-property-badges">
          <span>{TYPE_LABELS[property.type] || property.type}</span>
          {isVerified && (
            <span className="!bg-[#05070b]/90 !text-[#f4f7fc] inline-flex items-center gap-1">
              <BadgeCheck size={11} className="text-[#60a5fa]" /> Verified
            </span>
          )}
          {property.featured && <span className="estate-featured-badge">Featured</span>}
        </div>
        <button
          onClick={handleLike}
          disabled={saving}
          className="estate-favorite"
          aria-label={`${liked ? 'Remove from' : 'Add to'} favorites: ${property.title}`}
          aria-pressed={liked}
        >
          <Heart size={16} className={liked ? 'fill-[#3b82f6] text-[#3b82f6]' : ''} />
        </button>
      </div>
      <div className="estate-property-content">
        <div className="estate-property-location">
          <MapPin size={12} />
          <span>{property.location || property.city}</span>
          <span className="estate-property-status">
            {property.status === 'ACTIVE' ? 'For sale' : property.status === 'SOLD' ? 'Sold' : 'Archived'}
          </span>
        </div>
        <Link to={`/properties/${property.id}`} className="estate-property-title">
          <h3>{property.title}</h3>
          <ArrowUpRight size={17} />
        </Link>
        <p className="estate-property-price">{formatPrice(property.price)}</p>
        <div className="estate-property-specs">
          {config.bedrooms && property.bedrooms > 0 && <span><BedDouble size={13} />{property.bedrooms} Beds</span>}
          {config.bathrooms && property.bathrooms > 0 && <span><Bath size={13} />{property.bathrooms} Baths</span>}
          <span><Maximize2 size={13} />{formatArea(property.areaSqft)}</span>
        </div>
        {favoriteError && <p role="alert" className="mt-3 text-xs text-rose-400">{favoriteError}</p>}
      </div>
    </article>
  )
}
