import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { favoriteApi } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'
import PropertyCard3D from '../components/3d/PropertyCard3D'
import Skeleton from '../components/ui/Skeleton'

export default function Favorites() {
  const { isAuthenticated } = useAuthStore()

  const { data: properties, isLoading } = useQuery({
    queryKey: ['my-favorites'],
    queryFn: favoriteApi.getAll,
    enabled: isAuthenticated,
  })

  if (!isAuthenticated) {
    return (
      <div className="pt-32 text-center pb-28 bg-[#05070b] min-h-screen px-4">
        <div className="w-16 h-16 rounded-full bg-[#0e131d] border border-[#20293a] flex items-center justify-center mx-auto mb-4 text-[#60a5fa]">
          <Heart size={28} />
        </div>
        <h1 className="text-xl font-extrabold text-[#f4f7fc] mb-2">Saved</h1>
        <p className="text-[#94a3b8] text-sm mb-5">Please sign in to view your liked properties</p>
        <Link to="/login" className="btn-primary">Sign in</Link>
      </div>
    )
  }

  return (
    <div className="pt-16 min-h-screen bg-[#05070b] pb-28">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="estate-eyebrow mb-1">Watchlist</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#f4f7fc]">Saved</h1>
            <p className="text-[#94a3b8] text-xs sm:text-sm mt-0.5">
              {properties?.length ? `${properties.length} liked ${properties.length === 1 ? 'property' : 'properties'}` : 'Properties you tap the heart on'}
            </p>
          </div>
          {properties?.length > 0 && (
            <Link to="/properties" className="estate-text-link text-xs">
              Browse more
            </Link>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
          </div>
        ) : !properties?.length ? (
          /* Empty state matching video 01:10 */
          <div className="text-center py-24 bg-[#0e131d] border border-[#20293a] rounded-2xl px-6">
            <div className="w-16 h-16 rounded-full bg-[#161d2b] border border-[#20293a] flex items-center justify-center mx-auto mb-4 text-[#60a5fa]">
              <Heart size={28} />
            </div>
            <h2 className="text-lg font-extrabold text-[#f4f7fc] mb-1">Nothing saved yet</h2>
            <p className="text-[#94a3b8] text-sm mb-5">Tap the heart on any property to save it here.</p>
            <Link to="/properties" className="text-sm font-bold text-[#60a5fa] hover:text-[#93c5fd] transition-colors">
              Browse properties
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {properties.map((p) => <PropertyCard3D key={p.id} property={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}
