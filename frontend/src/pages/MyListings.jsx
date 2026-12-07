import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, ExternalLink, Eye, MessageCircle } from 'lucide-react'
import { propertyApi } from '../services/api'
import { formatPrice } from '../utils/helpers'
import Skeleton from '../components/ui/Skeleton'

export default function MyListings() {
  const qc = useQueryClient()
  const { data: properties, isLoading } = useQuery({ queryKey: ['my-properties'], queryFn: propertyApi.getMine })

  const deleteMut = useMutation({
    mutationFn: (id) => propertyApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-properties'] })
      qc.invalidateQueries({ queryKey: ['properties'] })
    },
  })

  return (
    <div className="pt-16 min-h-screen bg-[#080a0f] pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
          <div>
            <p className="estate-eyebrow mb-1">Dashboard</p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#f3f5f8]">My Listings</h1>
            <p className="text-[#96a1b4] text-xs sm:text-sm mt-0.5">All listings are free. No listing limit.</p>
          </div>
          <Link to="/post-property" className="btn-primary text-xs sm:text-sm py-2.5 px-4">
            <Plus size={16} /> Post New Property
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array(3).fill(0).map((_,i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
        ) : !properties?.length ? (
          <div className="text-center py-20 bg-[#10141d] rounded-2xl border border-[#222939] p-6">
            <p className="text-[#96a1b4] text-sm mb-4">You haven't listed any properties yet.</p>
            <Link to="/post-property" className="btn-primary text-sm py-2.5 px-5">List Your First Property</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {properties.map((p) => (
              <div key={p.id} className="bg-[#10141d] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 border border-[#222939] hover:border-[#f59e0b]/40 transition-colors">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <img
                    src={p.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=200&q=80'}
                    alt=""
                    className="w-20 h-16 rounded-xl object-contain bg-[#181e2b] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#f3f5f8] text-sm truncate">{p.title}</p>
                    <p className="text-[#96a1b4] text-xs">{p.city}, {p.state}</p>
                    <p className="text-[#f59e0b] font-extrabold text-xs sm:text-sm mt-0.5">{formatPrice(p.price)}</p>
                    <div className="flex items-center gap-3 text-[#657086] text-[11px] mt-1">
                      <span className="flex items-center gap-1"><Eye size={12} /> {p.views || 0} views</span>
                      <span className="flex items-center gap-1"><MessageCircle size={12} /> {p.inquiryCount || 0} inquiries</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#222939] w-full sm:w-auto">
                  <span className={`tag text-xs font-semibold ${p.status==='ACTIVE' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-[#181e2b] text-[#96a1b4] border-[#222939]'}`}>
                    {p.status === 'ACTIVE' ? 'For sale' : p.status === 'SOLD' ? 'Sold' : 'Archived'}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link to={`/properties/${p.id}`} className="p-2 rounded-lg hover:bg-[#181e2b] text-[#96a1b4] hover:text-[#f3f5f8] transition-colors" title="View">
                      <ExternalLink size={16} />
                    </Link>
                    <Link to={`/edit-property/${p.id}`} className="p-2 rounded-lg hover:bg-[#181e2b] text-[#f59e0b] transition-colors" title="Edit">
                      <Pencil size={16} />
                    </Link>
                    <button
                      onClick={() => { if(confirm('Delete this listing?')) deleteMut.mutate(p.id) }}
                      className="p-2 rounded-lg hover:bg-rose-500/15 text-rose-400 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
