import { Link, useNavigate } from 'react-router-dom'
import { BedDouble, Bath, Maximize2, MapPin, Heart } from 'lucide-react'
import { formatPrice, formatArea, TYPE_COLORS, TYPE_LABELS } from '../../utils/helpers'
import { useAuthStore } from '../../store/useAuthStore'
import VerifiedBadge from './VerifiedBadge'
import PropertyImage from './PropertyImage'
import { getPropertyConfig } from '../../utils/propertyFields'

export default function PropertyListItem({ property }) {
  const navigate = useNavigate()
  const config = getPropertyConfig(property.type)
  const { isAuthenticated, isFavorite, toggleFavorite } = useAuthStore()
  const liked = isFavorite(property.id)
  const img = property.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400'

  const handleLike = () => {
    if (!isAuthenticated) { navigate('/login'); return }
    toggleFavorite(property.id).catch(() => {})
  }

  return (
    <div className="card flex flex-col sm:flex-row group">
      <Link to={`/properties/${property.id}`} className="relative w-full sm:w-64 self-start shrink-0 bg-[#161d2b]">
        <PropertyImage src={img} alt={property.title} sizes="(max-width: 640px) 100vw, 256px" className="block w-full h-auto" />
        <span className={`badge absolute top-3 left-3 backdrop-blur-md ${TYPE_COLORS[property.type]}`}>{TYPE_LABELS[property.type] || property.type}</span>
        {property.featured && <span className="badge absolute top-3 right-3 bg-[#3b82f6] text-white">Featured</span>}
      </Link>
      <div className="min-w-0 min-h-0 flex-1 p-5 flex flex-col justify-between">
      <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="text-2xl font-extrabold text-[#3b82f6]">{formatPrice(property.price)}</p>
            {(property.owner?.emailVerified || property.owner?.phoneVerified) && <VerifiedBadge />}
          </div>
          <Link to={`/properties/${property.id}`}>
            <h3 className="font-bold text-[#f4f7fc] text-base mb-1 hover:text-[#60a5fa] transition-colors line-clamp-1">{property.title}</h3>
          </Link>
          <div className="flex items-center gap-1 text-[#94a3b8] text-xs mb-3">
            <MapPin size={12} className="text-[#64748b]" /><span>{property.location}</span>
          </div>
          <p className="text-[#94a3b8] text-sm line-clamp-2">{property.description}</p>
        </div>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#20293a]">
          <div className="flex gap-4 text-xs text-[#94a3b8] font-medium">
            {config.bedrooms && property.bedrooms > 0 && <span className="flex items-center gap-1"><BedDouble size={13} />{property.bedrooms} BHK</span>}
            {config.bathrooms && property.bathrooms > 0 && <span className="flex items-center gap-1"><Bath size={13} />{property.bathrooms} Bath</span>}
            <span className="flex items-center gap-1"><Maximize2 size={13} />{formatArea(property.areaSqft)}</span>
          </div>
          <button onClick={handleLike} className="p-2 rounded-full hover:bg-[#161d2b] transition-colors">
            <Heart size={16} className={liked ? 'fill-[#3b82f6] text-[#3b82f6]' : 'text-[#64748b]'} />
          </button>
        </div>
      </div>
    </div>
  )
}
