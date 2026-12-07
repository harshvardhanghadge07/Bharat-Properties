import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, ExternalLink, Eye, MessageCircle, Building2 } from 'lucide-react'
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
    <div className="pt-16 min-h-screen bg-[#05070b] pb-28">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
          <div>
            <p className="estate-eyebrow mb-1">Dashboard</p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#f4f7fc]">My properties</h1>
            <p className="text-[#94a3b8] text-xs sm:text-sm mt-0.5">All listings are free. No listing limit.</p>
          </div>
          <Link to="/post-property" className="btn-primary text-xs sm:text-sm py-2.5 px-4 self-start sm:self-auto">
            <Plus size={16} /> List a property
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">{Array(3).fill(0).map((_,i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
        ) : !properties?.length ? (
          /* Empty state matching video 00:42 */
          <div className="text-center py-24 bg-[#0e131d] rounded-2xl border border-[#20293a] p-6">
            <div className="w-16 h-16 rounded-full bg-[#161d2b] border border-[#20293a] flex items-center justify-center mx-auto mb-4 text-[#64748b]">
              <Building2 size={28} />
            </div>
            <h2 className="text-lg font-extrabold text-[#f4f7fc] mb-1">No properties listed yet</h2>
            <p className="text-[#94a3b8] text-sm mb-5">List one for buyers across India to discover.</p>
            <Link to="/post-property" className="btn-primary text-sm py-2.5 px-5">
              <Plus size={16} /> List a property
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {properties.map((p) => (
              <div key={p.id} className="bg-[#0e131d] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 border border-[#20293a] hover:border-[#3b82f6]/45 transition-colors">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <img
                    src={p.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=200&q=80'}
                    alt=""
                    className="w-20 h-16 rounded-xl object-cover bg-[#161d2b] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#f4f7fc] text-sm truncate">{p.title}</p>
                    <p className="text-[#94a3b8] text-xs">{p.city}, {p.state}</p>
                    <p className="text-[#60a5fa] font-extrabold text-xs sm:text-sm mt-0.5">{formatPrice(p.price)}</p>
                    <div className="flex items-center gap-3 text-[#64748b] text-[11px] mt-1">
                      <span className="flex items-center gap-1"><Eye size={12} /> {p.views || 0} views</span>
                      <span className="flex items-center gap-1"><MessageCircle size={12} /> {p.inquiryCount || 0} inquiries</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#20293a] w-full sm:w-auto">
                  <span className={`tag text-xs font-semibold ${p.status==='ACTIVE' ? 'bg-[#3b82f6]/15 text-[#60a5fa] border-[#3b82f6]/30' : 'bg-[#161d2b] text-[#94a3b8] border-[#20293a]'}`}>
                    {p.status === 'ACTIVE' ? 'For sale' : p.status === 'SOLD' ? 'Sold' : 'Archived'}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link to={`/properties/${p.id}`} className="p-2 rounded-lg hover:bg-[#161d2b] text-[#94a3b8] hover:text-[#f4f7fc] transition-colors" title="View">
                      <ExternalLink size={16} />
                    </Link>
                    <Link to={`/edit-property/${p.id}`} className="p-2 rounded-lg hover:bg-[#161d2b] text-[#60a5fa] transition-colors" title="Edit">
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
