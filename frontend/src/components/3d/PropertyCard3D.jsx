import { useState } from 'react'
import { formatPrice, formatArea, TYPE_LABELS } from '../../utils/helpers'
import { Heart, ArrowUpRight, BadgeCheck } from 'lucide-react'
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

  const specItems = []
  if (property.areaSqft) specItems.push(formatArea(property.areaSqft))
  if (config.bedrooms && property.bedrooms > 0) specItems.push(`${property.bedrooms} Beds`)
  if (config.bathrooms && property.bathrooms > 0) specItems.push(`${property.bathrooms} Baths`)

  return (
    <article className={`estate-property-card${uniform ? ' estate-property-card--uniform' : ''}`}>
      {/* Clean inset image — zero text/badges overlaid on the photo */}
      <div className="estate-property-image">
        <Link to={`/properties/${property.id}`} aria-label={`View ${property.title}`}>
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
      </div>

      {/* All text & actions live cleanly outside the image */}
      <div className="estate-property-content">
        <div className="estate-property-split">
          <div className="estate-property-meta">
            <Link to={`/properties/${property.id}`} className="estate-property-title">
              <h3>{property.title}</h3>
            </Link>
            <p className="estate-property-subtitle">
              <span>{property.location || property.city}</span>
              {isVerified && (
                <BadgeCheck size={12} className="text-[#60a5fa] shrink-0" aria-label="Verified owner" />
              )}
              {property.status === 'SOLD' && (
                <span className="estate-property-sold">Sold</span>
              )}
            </p>
          </div>

          <div className="estate-property-divider" aria-hidden="true" />

          <div className="estate-property-price-col">
            <p className="estate-property-price">{formatPrice(property.price)}</p>
            <span className="estate-property-type">{TYPE_LABELS[property.type] || property.type}</span>
          </div>
        </div>

        <div className="estate-property-footer">
          <div className="estate-property-specs" aria-label="Property specifications">
            {specItems.map((item, idx) => (
              <span key={idx} className="estate-property-spec-item">
                <span className="estate-spec-dot" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>

          <div className="estate-property-actions">
            <button
              type="button"
              onClick={handleLike}
              disabled={saving}
              className="estate-favorite"
              aria-label={`${liked ? 'Remove from' : 'Add to'} favorites: ${property.title}`}
              aria-pressed={liked}
            >
              <Heart size={14} className={liked ? 'fill-[#3b82f6] text-[#3b82f6]' : ''} />
            </button>
            <Link
              to={`/properties/${property.id}`}
              aria-label={`Open ${property.title}`}
              className="estate-card-arrow"
            >
              <ArrowUpRight size={16} strokeWidth={2.4} />
            </Link>
          </div>
        </div>

        {favoriteError && <p role="alert" className="mt-2 text-xs text-rose-400">{favoriteError}</p>}
      </div>
    </article>
  )
}
