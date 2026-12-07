import PropertyTypeFields from '../../components/ui/PropertyTypeFields'
import ListingContactFields from '../../components/ui/ListingContactFields'
import { propertyPayload, normalizePropertyType } from '../../utils/propertyFields'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Star, Loader2, ImagePlus } from 'lucide-react'
import { propertyApi, uploadApi } from '../../services/api'
import { formatPrice, TYPE_LABELS } from '../../utils/helpers'
import { ALL_STATES, getCitiesByState } from '../../utils/indiaData'
import Skeleton from '../../components/ui/Skeleton'
import AdminNav from '../../components/ui/AdminNav'
import PropertyLocationPicker from '../../components/ui/PropertyLocationPicker'

const ADMIN_PHOTO_LIMIT = 5

const EMPTY = {
  title:'', description:'', price:'', type:'APARTMENT', status:'ACTIVE',
  location:'', city:'', state:'', pincode:'', bedrooms:'', bathrooms:'',
  areaSqft:'', whatsappNumber:'', details:{}, images:[], amenities:[], featured:false, lat: null, lng: null,
}

export default function ManageListings() {
  const qc              = useQueryClient()
  const [modal, setModal]     = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm]       = useState(EMPTY)
  const [amenityInput, setAmenityInput] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const { data, isLoading } = useQuery({ queryKey:['properties',{}], queryFn:() => propertyApi.getAll({ limit:50 }) })

  const createMut = useMutation({
    mutationFn: (d) => propertyApi.create(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['properties'] }); closeModal() },
  })
  const updateMut = useMutation({
    mutationFn: ({ id, ...d }) => propertyApi.update(id, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['properties'] }); closeModal() },
  })
  const deleteMut = useMutation({
    mutationFn: (id) => propertyApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['properties'] }),
  })

  const openNew  = () => { setEditing(null); setForm(EMPTY); setModal(true) }
  const openEdit = (p) => {
    setEditing(p._id || p.id)
    setForm({ ...p, type: normalizePropertyType(p.type), details: p.details || {}, whatsappNumber: p.whatsappNumber || '', images: p.images?.length ? p.images : [], price: String(p.price), areaSqft: String(p.areaSqft), bedrooms: String(p.bedrooms ?? ''), bathrooms: String(p.bathrooms ?? '') })
    setModal(true)
  }
  const closeModal = () => { setModal(false); setEditing(null); setForm(EMPTY) }

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = propertyPayload(form)
    if (editing) updateMut.mutate({ id: editing, ...payload })
    else createMut.mutate(payload)
  }

  const addAmenity = () => {
    if (amenityInput.trim()) { setForm((f) => ({ ...f, amenities: [...f.amenities, amenityInput.trim()] })); setAmenityInput('') }
  }
  const removeAmenity = (i) => setForm((f) => ({ ...f, amenities: f.amenities.filter((_,j) => j!==i) }))

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    if (form.images.length + files.length > ADMIN_PHOTO_LIMIT) {
      setUploadError(`Maximum ${ADMIN_PHOTO_LIMIT} photos per listing`)
      return
    }
    setUploadError('')
    setUploading(true)
    try {
      const { urls } = await uploadApi.images(files)
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }))
    } catch (err) {
      setUploadError(err.error || 'Failed to upload photos. Please try again.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }
  const removeImage = (idx) => setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }))

  const inp = (key, extra={}) => ({
    value: form[key] ?? '',
    onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })),
    className: 'input-field text-sm',
    ...extra,
  })

  return (
    <div className="pt-16 min-h-screen bg-[#05070b] pb-16">
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <p className="estate-eyebrow mb-1">Admin</p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#f4f7fc]">Manage Listings</h1>
            <p className="text-[#94a3b8] text-xs sm:text-sm">Manage all property listings across India</p>
          </div>
          <button onClick={openNew} className="btn-primary text-xs sm:text-sm py-2.5 px-4">
            <Plus size={16} /> Add Property
          </button>
        </div>

        {/* Table */}
        <div className="bg-[#0e131d] rounded-2xl border border-[#20293a] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[650px]">
              <thead className="bg-[#161d2b] border-b border-[#20293a]">
                <tr>{['Image','Title','City','Type','Price','Status','Featured','Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-[#20293a]">
                {isLoading ? Array(5).fill(0).map((_,i) => (
                  <tr key={i}><td colSpan={8} className="px-4 py-3"><Skeleton className="h-8" /></td></tr>
                )) : data?.properties?.map((p) => (
                  <tr key={p._id || p.id} className="hover:bg-[#161d2b]/60 transition-colors">
                    <td className="px-4 py-3">
                      <img src={p.images?.[0]} alt="" className="w-14 h-10 rounded-lg object-contain bg-[#161d2b]" />
                    </td>
                    <td className="px-4 py-3 max-w-xs"><p className="font-semibold text-[#f4f7fc] truncate">{p.title}</p></td>
                    <td className="px-4 py-3 text-[#94a3b8]">{p.city}</td>
                    <td className="px-4 py-3"><span className="tag">{TYPE_LABELS[p.type] || p.type}</span></td>
                    <td className="px-4 py-3 text-[#3b82f6] font-bold">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3">
                      <span className={`tag ${p.status==='ACTIVE' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : p.status==='SOLD' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' : 'bg-amber-500/15 text-amber-400 border-amber-500/30'}`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Star size={16} className={p.featured ? 'fill-[#3b82f6] text-[#3b82f6]' : 'text-[#64748b]'} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-sky-500/15 text-sky-400 transition-colors"><Pencil size={14} /></button>
                        <button onClick={() => { if(window.confirm('Delete this property?')) deleteMut.mutate(p._id || p.id) }}
                          className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 transition-colors"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-start justify-center p-4 overflow-y-auto">
            <motion.div initial={{ scale:0.95,opacity:0 }} animate={{ scale:1,opacity:1 }} exit={{ scale:0.95,opacity:0 }}
              className="bg-[#0e131d] border border-[#20293a] rounded-2xl shadow-2xl w-full max-w-2xl my-8">
              <div className="flex items-center justify-between p-6 border-b border-[#20293a]">
                <h2 className="text-lg font-extrabold text-[#f4f7fc]">{editing ? 'Edit Property' : 'Add New Property'}</h2>
                <button onClick={closeModal} className="p-2 rounded-lg text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b]"><X size={18} /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1">Title *</label>
                    <input {...inp('title')} required placeholder="e.g. 3BHK Flat in Bandra West" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1">Description *</label>
                    <textarea {...inp('description')} required rows={3} className="input-field text-sm resize-none" placeholder="Property description..." />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1">Status</label>
                    <select {...inp('status')}>
                      {['ACTIVE','SOLD'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>

                  <div className="col-span-2"><PropertyTypeFields form={form} setForm={setForm} /></div>
                  <div className="col-span-2"><ListingContactFields form={form} setForm={setForm} /></div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1">Location *</label>
                    <input {...inp('location')} required placeholder="Bandra West, Mumbai" />
                    <div className="mt-3"><PropertyLocationPicker address={[form.location, form.city, form.state].filter(Boolean).join(', ')} lat={form.lat ?? null} lng={form.lng ?? null} onChange={(point) => setForm((current) => ({ ...current, ...point }))} /></div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1">City *</label>
                    <select {...inp('city')} required>
                      <option value="">Select City</option>
                      {(form.state ? getCitiesByState(form.state) : []).map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1">State *</label>
                    <select value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value, city: '' }))} required className="input-field text-sm">
                      <option value="">Select State</option>
                      {ALL_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1">
                      Property Photos {form.images.length > 0 && <span className="text-[#64748b] font-normal">({form.images.length}/{ADMIN_PHOTO_LIMIT})</span>}
                    </label>

                    {uploadError && (
                      <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-lg px-3 py-2 mb-2">{uploadError}</div>
                    )}

                    {form.images.length > 0 && (
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mb-2">
                        {form.images.map((url, idx) => (
                          <div key={url + idx} className="relative self-start rounded-lg overflow-hidden border border-[#20293a] group">
                            <img src={url} alt={`Photo ${idx + 1}`} className="block w-full h-auto" />
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/75 hover:bg-black text-white rounded-full flex items-center justify-center"
                            >
                              <X size={11} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {form.images.length < ADMIN_PHOTO_LIMIT && (
                      <label
                        htmlFor="admin-photo-upload"
                        className={`flex items-center justify-center gap-2 border-2 border-dashed rounded-lg py-4 px-3 cursor-pointer text-xs transition-colors ${
                          uploading ? 'border-[#20293a] bg-[#161d2b] cursor-wait text-[#64748b]' : 'border-[#20293a] hover:border-[#3b82f6]/60 hover:bg-[#161d2b]/60 text-[#94a3b8]'
                        }`}
                      >
                        {uploading ? (
                          <><Loader2 size={15} className="animate-spin text-[#3b82f6]" /> Uploading…</>
                        ) : (
                          <><ImagePlus size={15} className="text-[#3b82f6]" /> Click to upload photos</>
                        )}
                        <input
                          id="admin-photo-upload"
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handlePhotoUpload}
                          disabled={uploading}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1">Amenities</label>
                    <div className="flex gap-2 mb-2">
                      <input value={amenityInput} onChange={(e) => setAmenityInput(e.target.value)}
                        onKeyDown={(e) => e.key==='Enter' && (e.preventDefault(), addAmenity())}
                        className="input-field text-sm flex-1" placeholder="e.g. Swimming Pool" />
                      <button type="button" onClick={addAmenity} className="px-3 py-2 bg-[#161d2b] border border-[#20293a] hover:border-[#3b82f6] text-[#f4f7fc] rounded-lg text-sm font-semibold">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {form.amenities.map((a,i) => (
                        <span key={i} className="tag">
                          {a} <button type="button" onClick={() => removeAmenity(i)} className="text-[#64748b] hover:text-rose-400"><X size={10} /></button>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2 flex items-center gap-2">
                    <input type="checkbox" id="featured" checked={form.featured}
                      onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                      className="w-4 h-4 accent-[#3b82f6]" />
                    <label htmlFor="featured" className="text-sm text-[#f4f7fc] font-semibold">Mark as Featured</label>
                  </div>
                </div>
                {(createMut.error || updateMut.error) && <p role="alert" className="text-sm text-rose-400">{(createMut.error || updateMut.error).error || 'Could not save this listing.'}</p>}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={closeModal} className="btn-outline flex-1 justify-center">Cancel</button>
                  <button type="submit" disabled={createMut.isPending || updateMut.isPending || uploading}
                    className="btn-primary flex-1 justify-center">
                    {createMut.isPending || updateMut.isPending ? 'Saving...' : editing ? 'Update Property' : 'Add Property'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
