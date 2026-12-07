import PropertyTypeFields from '../components/ui/PropertyTypeFields'
import ListingContactFields from '../components/ui/ListingContactFields'
import { propertyPayload, normalizePropertyType } from '../utils/propertyFields'
import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, AlertCircle, X, Loader2, ImagePlus } from 'lucide-react'
import { propertyApi, uploadApi } from '../services/api'
import { ALL_STATES, getCitiesByState } from '../utils/indiaData'
import { useAuthStore } from '../store/useAuthStore'
import PropertyLocationPicker from '../components/ui/PropertyLocationPicker'

const EMPTY = {
  title:'', description:'', price:'', type:'APARTMENT',
  location:'', city:'', state:'', pincode:'', bedrooms:'', bathrooms:'',
  areaSqft:'', whatsappNumber:'', details:{}, images:[], amenities:[], lat: null, lng: null,
}

export default function PostProperty() {
  const qc = useQueryClient()
  const { id } = useParams()
  const isEditMode = Boolean(id)
  const { isAuthenticated, user } = useAuthStore()
  const [form, setForm] = useState(EMPTY)
  const [amenityInput, setAmenityInput] = useState('')
  const [success, setSuccess] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const { data: existingProperty, isLoading: loadingProperty } = useQuery({
    queryKey: ['property', id],
    queryFn: () => propertyApi.getOne(id),
    enabled: isEditMode && isAuthenticated,
  })

  useEffect(() => {
    if (!existingProperty) return
    setForm({
      title: existingProperty.title || '',
      description: existingProperty.description || '',
      price: existingProperty.price ?? '',
      type: normalizePropertyType(existingProperty.type || 'APARTMENT'),
      whatsappNumber: existingProperty.whatsappNumber || '',
      details: existingProperty.details || {},
      location: existingProperty.location || '',
      city: existingProperty.city || '',
      state: existingProperty.state || '',
      pincode: existingProperty.pincode || '',
      lat: existingProperty.lat ?? null,
      lng: existingProperty.lng ?? null,
      bedrooms: existingProperty.bedrooms ?? '',
      bathrooms: existingProperty.bathrooms ?? '',
      areaSqft: existingProperty.areaSqft ?? '',
      images: existingProperty.images || [],
      amenities: existingProperty.amenities || [],
    })
  }, [existingProperty])

  const createMut = useMutation({
    mutationFn: (data) => propertyApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-properties'] })
      qc.invalidateQueries({ queryKey: ['properties'] })
      setSuccess(true)
    },
    onError: (err) => {
      alert(err.error || 'Failed to create listing')
    },
  })

  const updateMut = useMutation({
    mutationFn: (data) => propertyApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-properties'] })
      qc.invalidateQueries({ queryKey: ['properties'] })
      qc.invalidateQueries({ queryKey: ['property', id] })
      setSuccess(true)
    },
    onError: (err) => alert(err.error || 'Failed to update listing'),
  })

  if (!isAuthenticated) {
    return (
      <div className="pt-32 text-center pb-20 bg-[#080a0f] min-h-screen">
        <p className="text-[#96a1b4] mb-4">Please login to {isEditMode ? 'edit this' : 'post a'} property</p>
        <Link to="/login" className="btn-primary">Login</Link>
      </div>
    )
  }

  if (isEditMode && existingProperty && user?.role !== 'ADMIN' && existingProperty.owner !== user?.id && existingProperty.owner?.id !== user?.id) {
    return (
      <div className="pt-32 text-center pb-20 bg-[#080a0f] min-h-screen">
        <AlertCircle size={48} className="text-[#f59e0b] mx-auto mb-4" />
        <p className="text-[#96a1b4] mb-4">You're not authorized to edit this listing.</p>
        <Link to="/my-listings" className="btn-primary">Back to My Listings</Link>
      </div>
    )
  }

  if (isEditMode && loadingProperty) {
    return <div className="pt-32 text-center pb-20 text-[#96a1b4] bg-[#080a0f] min-h-screen">Loading listing…</div>
  }

  if (success) {
    return (
      <div className="pt-32 pb-20 text-center max-w-md mx-auto px-4 min-h-screen">
        <CheckCircle2 size={64} className="text-emerald-400 mx-auto mb-4" />
        <h2 className="text-2xl font-extrabold text-[#f3f5f8] mb-2">{isEditMode ? 'Property Updated!' : 'Property Listed!'}</h2>
        <p className="text-[#96a1b4] mb-6">
          {isEditMode ? 'Your changes have been saved.' : 'Your property is now live on Bharat Properties.'}
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/my-listings" className="btn-outline">My Listings</Link>
          {isEditMode ? (
            <Link to={`/properties/${id}`} className="btn-primary">View Listing</Link>
          ) : (
            <button onClick={() => { setSuccess(false); setForm(EMPTY) }} className="btn-primary">Add Another</button>
          )}
        </div>
      </div>
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = propertyPayload(form)
    if (isEditMode) updateMut.mutate(payload)
    else createMut.mutate(payload)
  }

  const addAmenity = () => {
    if (amenityInput.trim()) { setForm((f) => ({ ...f, amenities: [...f.amenities, amenityInput.trim()] })); setAmenityInput('') }
  }
  const removeAmenity = (i) => setForm((f) => ({ ...f, amenities: f.amenities.filter((_,j) => j!==i) }))

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    if (form.images.length + files.length > photoLimit) {
      setUploadError(`You can upload up to ${photoLimit} photos per listing.`)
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

  const inp = (key) => ({
    value: form[key] ?? '',
    onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })),
    className: 'input-field',
  })

  const cityOptions = form.state ? getCitiesByState(form.state) : []
  const photoLimit = 5

  return (
    <div className="pt-16 min-h-screen bg-[#080a0f]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-6">
          <p className="estate-eyebrow mb-1">{isEditMode ? 'Edit listing' : 'Submit listing'}</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#f3f5f8]">{isEditMode ? 'Edit Your Property' : 'Post Your Property'}</h1>
          <p className="text-[#96a1b4] text-sm mt-1">
            {isEditMode ? 'Update your listing details below' : 'Fill in the details to list your property on Bharat Properties'}
          </p>
        </div>

        <p className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-4 py-2.5 mb-6">
          Listing your property is free. No payment or listing limit.
        </p>

        <form onSubmit={handleSubmit} className="bg-[#10141d] border border-[#222939] rounded-2xl p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Title *</label>
            <input {...inp('title')} required placeholder="e.g. 3BHK Flat in Andheri West" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Description *</label>
            <textarea {...inp('description')} required rows={4} className="input-field resize-none" placeholder="Describe your property..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Pincode</label>
              <input {...inp('pincode')} placeholder="400001" />
            </div>
          </div>

          <PropertyTypeFields form={form} setForm={setForm} />
          <ListingContactFields form={form} setForm={setForm} email={isEditMode ? (existingProperty?.owner?.id === user?.id ? user?.email : undefined) : user?.email} />

          <div>
            <label htmlFor="property-address" className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Address / Locality *</label>
            <input id="property-address" {...inp('location')} required placeholder="Building, street, locality" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">State *</label>
              <select
                value={form.state}
                onChange={(e) => setForm((f) => ({ ...f, state: e.target.value, city: '' }))}
                required className="input-field"
              >
                <option value="">Select State</option>
                {ALL_STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">City *</label>
              <select {...inp('city')} required disabled={!form.state} className="input-field disabled:opacity-50">
                <option value="">{form.state ? 'Select City' : 'Select State First'}</option>
                {cityOptions.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <PropertyLocationPicker address={[form.location, form.city, form.state, form.pincode].filter(Boolean).join(', ')} lat={form.lat} lng={form.lng} onChange={(point) => setForm((current) => ({ ...current, ...point }))} />

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">
              Property Photos {form.images.length > 0 && <span className="text-[#657086] font-normal">({form.images.length}/{photoLimit})</span>}
            </label>

            {uploadError && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-lg px-3 py-2 mb-2">{uploadError}</div>
            )}

            {form.images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-3">
                {form.images.map((url, idx) => (
                  <div key={url + idx} className="relative self-start rounded-lg overflow-hidden border border-[#222939] group">
                    <img src={url} alt={`Property photo ${idx + 1}`} className="block w-full h-auto" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 w-6 h-6 bg-black/75 hover:bg-black text-white rounded-full flex items-center justify-center transition-colors"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {form.images.length < photoLimit && (
              <label
                htmlFor="photo-upload"
                className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl py-8 px-4 cursor-pointer transition-colors ${
                  uploading ? 'border-[#222939] bg-[#181e2b] cursor-wait' : 'border-[#222939] hover:border-[#f59e0b]/60 hover:bg-[#181e2b]/60'
                }`}
              >
                {uploading ? (
                  <>
                    <Loader2 size={22} className="text-[#f59e0b] animate-spin" />
                    <span className="text-sm text-[#96a1b4]">Uploading photos…</span>
                  </>
                ) : (
                  <>
                    <ImagePlus size={22} className="text-[#f59e0b]" />
                    <span className="text-sm text-[#f3f5f8] font-semibold">Click to upload photos</span>
                    <span className="text-xs text-[#657086]">JPG, PNG — up to 10MB each, max {photoLimit} photos per listing</span>
                  </>
                )}
                <input
                  id="photo-upload"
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

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#96a1b4] mb-1.5">Amenities</label>
            <div className="flex gap-2 mb-2">
              <input value={amenityInput} onChange={(e) => setAmenityInput(e.target.value)}
                onKeyDown={(e) => e.key==='Enter' && (e.preventDefault(), addAmenity())}
                className="input-field flex-1" placeholder="e.g. Swimming Pool" />
              <button type="button" onClick={addAmenity} className="px-4 py-2 bg-[#181e2b] border border-[#222939] hover:border-[#f59e0b] text-[#f3f5f8] rounded-lg text-sm font-semibold">Add</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.amenities.map((a,i) => (
                <span key={i} className="tag">{a} <button type="button" onClick={() => removeAmenity(i)} className="ml-1 text-[#96a1b4] hover:text-[#f3f5f8]">×</button></span>
              ))}
            </div>
          </div>

          <button type="submit" disabled={createMut.isPending || updateMut.isPending || uploading} className="btn-primary w-full justify-center py-3">
            {createMut.isPending || updateMut.isPending
              ? (isEditMode ? 'Saving...' : 'Submitting...')
              : uploading ? 'Uploading photos…' : (isEditMode ? 'Save Changes' : 'List Property')}
          </button>
        </form>
      </div>
    </div>
  )
}
