import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Mail, Phone, Trash2, CheckCheck, Eye, Search } from 'lucide-react'
import { inquiryApi } from '../../services/api'
import Skeleton from '../../components/ui/Skeleton'
import AdminNav from '../../components/ui/AdminNav'

export default function AdminInquiries() {
  const qc = useQueryClient()
  const [selected, setSelected] = useState(null)
  const [search, setSearch]     = useState('')
  const [filter, setFilter]     = useState('all')

  const { data, isLoading } = useQuery({
    queryKey: ['inquiries', filter],
    queryFn: () => inquiryApi.getAll({ read: filter === 'unread' ? 'false' : filter === 'read' ? 'true' : undefined, limit: 50 }),
  })

  const markReadMut = useMutation({
    mutationFn: (id) => inquiryApi.markRead(id),
    onSuccess: () => qc.invalidateQueries(['inquiries']),
  })
  const deleteMut = useMutation({
    mutationFn: (id) => inquiryApi.delete(id),
    onSuccess: () => { qc.invalidateQueries(['inquiries']); setSelected(null) },
  })

  const inquiries = (data?.inquiries || []).filter((i) =>
    search ? i.name.toLowerCase().includes(search.toLowerCase()) || i.email.toLowerCase().includes(search.toLowerCase()) : true
  )

  return (
    <div className="pt-16 min-h-screen bg-[#080a0f] pb-16">
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="mb-6">
          <p className="estate-eyebrow mb-1">Admin</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#f3f5f8]">Inquiries</h1>
          <p className="text-[#96a1b4] text-xs sm:text-sm">Manage property inquiries from potential buyers</p>
        </div>

        <div className="bg-[#10141d] rounded-2xl border border-[#222939] overflow-hidden flex flex-col md:flex-row" style={{ minHeight: 500 }}>
          {/* List pane */}
          <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-[#222939] flex flex-col shrink-0">
            <div className="p-4 border-b border-[#222939] space-y-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#657086]" />
                <input value={search} onChange={(e) => setSearch(e.target.value)}
                  className="input-field text-sm pl-8" placeholder="Search by name or email..." />
              </div>
              <div className="flex gap-1">
                {['all','unread','read'].map((f) => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={`flex-1 text-xs py-1.5 rounded-lg font-bold capitalize transition-colors ${filter === f ? 'bg-[#f59e0b] text-[#080a0f]' : 'bg-[#181e2b] text-[#96a1b4] hover:text-[#f3f5f8]'}`}>
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-y-auto flex-1">
              {isLoading ? (
                <div className="p-4 space-y-3">{Array(6).fill(0).map((_,i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
              ) : inquiries.length === 0 ? (
                <div className="text-center py-16 text-[#657086]">
                  <Mail size={32} className="mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No inquiries found</p>
                </div>
              ) : inquiries.map((inq) => (
                <button key={inq.id} onClick={() => { setSelected(inq); if (!inq.read) markReadMut.mutate(inq.id) }}
                  className={`w-full text-left p-4 border-b border-[#222939] hover:bg-[#181e2b] transition-colors ${selected?.id === inq.id ? 'bg-[#181e2b] border-l-2 border-l-[#f59e0b]' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm truncate ${!inq.read ? 'font-bold text-[#f3f5f8]' : 'font-medium text-[#96a1b4]'}`}>{inq.name}</p>
                        {!inq.read && <span className="w-2 h-2 bg-[#f59e0b] rounded-full shrink-0" />}
                      </div>
                      <p className="text-xs text-[#96a1b4] truncate mt-0.5">{inq.property?.title}</p>
                      <p className="text-xs text-[#657086] mt-0.5">{new Date(inq.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Detail pane */}
          <div className="flex-1 hidden md:flex flex-col">
            {selected ? (
              <motion.div key={selected.id} initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} className="p-8 flex-1 overflow-y-auto">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#f59e0b]/15 border border-[#f59e0b]/30 rounded-xl flex items-center justify-center">
                      <span className="text-[#f59e0b] font-extrabold text-lg">{selected.name[0]}</span>
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-[#f3f5f8]">{selected.name}</h2>
                      <p className="text-[#96a1b4] text-sm">{new Date(selected.createdAt).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => markReadMut.mutate(selected.id)}
                      className="p-2 rounded-lg hover:bg-emerald-500/15 text-emerald-400 transition-colors" title="Mark read">
                      <CheckCheck size={16} />
                    </button>
                    <button onClick={() => { if(window.confirm('Delete this inquiry?')) deleteMut.mutate(selected.id) }}
                      className="p-2 rounded-lg hover:bg-rose-500/15 text-rose-400 transition-colors" title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="bg-[#f59e0b]/10 border border-[#f59e0b]/25 rounded-xl p-4 mb-6">
                  <p className="text-[10px] text-[#f59e0b] font-bold uppercase tracking-wider mb-1">Inquiry About</p>
                  <p className="font-bold text-[#f3f5f8]">{selected.property?.title}</p>
                  <p className="text-[#96a1b4] text-sm">{selected.property?.city}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <a href={`mailto:${selected.email}`}
                    className="flex items-center gap-3 p-3 bg-[#181e2b] border border-[#222939] rounded-xl hover:border-[#f59e0b]/40 transition-colors group">
                    <div className="w-8 h-8 bg-sky-500/15 rounded-lg flex items-center justify-center">
                      <Mail size={14} className="text-sky-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#657086]">Email</p>
                      <p className="text-sm font-semibold text-[#f3f5f8] group-hover:text-[#f59e0b] truncate">{selected.email}</p>
                    </div>
                  </a>
                  {selected.phone && (
                    <a href={`tel:${selected.phone}`}
                      className="flex items-center gap-3 p-3 bg-[#181e2b] border border-[#222939] rounded-xl hover:border-emerald-500/40 transition-colors group">
                      <div className="w-8 h-8 bg-emerald-500/15 rounded-lg flex items-center justify-center">
                        <Phone size={14} className="text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-xs text-[#657086]">Phone</p>
                        <p className="text-sm font-semibold text-[#f3f5f8] group-hover:text-emerald-400">{selected.phone}</p>
                      </div>
                    </a>
                  )}
                </div>

                <div>
                  <p className="text-[10px] font-bold text-[#657086] uppercase tracking-wider mb-2">Message</p>
                  <p className="text-[#f3f5f8] text-sm leading-relaxed bg-[#181e2b] border border-[#222939] rounded-xl p-4">{selected.message}</p>
                </div>

                <div className="mt-6">
                  <a href={`mailto:${selected.email}?subject=Re: ${selected.property?.title}`}
                    className="btn-primary w-full justify-center">
                    <Mail size={16} /> Reply via Email
                  </a>
                </div>
              </motion.div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-[#657086] flex-col gap-3">
                <Eye size={40} className="opacity-30" />
                <p className="text-sm">Select an inquiry to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
