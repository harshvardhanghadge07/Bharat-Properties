import PropertyTypeFields from '../components/ui/PropertyTypeFields'
import ListingContactFields from '../components/ui/ListingContactFields'
import { propertyPayload, normalizePropertyType } from '../utils/propertyFields'
import { PROPERTY_TYPES, TYPE_LABELS, formatPrice } from '../utils/helpers'
import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  ImagePlus,
  ArrowLeft,
  Building2,
  Home as HomeIcon,
  Trees,
  Store,
  Warehouse,
  Hotel,
  Briefcase,
  Sprout,
  BedDouble,
} from 'lucide-react'
import { propertyApi, uploadApi } from '../services/api'
import { ALL_STATES, getCitiesByState } from '../utils/indiaData'
import { useAuthStore } from '../store/useAuthStore'
import PropertyLocationPicker from '../components/ui/PropertyLocationPicker'

const EMPTY = {
  title:'', description:'', price:'', type:'APARTMENT',
  location:'', city:'', state:'', pincode:'', bedrooms:'', bathrooms:'',
  areaSqft:'', whatsappNumber:'', details:{}, images:[], amenities:[], lat: null, lng: null,
}

const STEP_META = [
  { id: 1, label: 'Property type', title: 'What are you listing?', sub: 'Pick the closest match. You can update details anytime.' },
  { id: 2, label: 'Location', title: 'Where is it located?', sub: 'Enter the state, city, and address, then pin it on the map.' },
  { id: 3, label: 'Details & price', title: 'Tell us about your property', sub: 'Add title, description, price, and key specifications.' },
  { id: 4, label: 'Photos & amenities', title: 'Add photos & amenities', sub: 'Upload up to 5 clear photos to attract more buyers.' },
  { id: 5, label: 'Contact & publish', title: 'How should buyers reach you?', sub: 'Review your contact details and publish for free.' },
]

const TYPE_ICONS = {
  APARTMENT: Building2,
  VILLA: HomeIcon,
  PLOT: Trees,
  PG_HOSTEL: BedDouble,
  ROW_HOUSE: HomeIcon,
  SHOP_SHOWROOM: Store,
  WAREHOUSE: Warehouse,
  HOTEL_RESORT: Hotel,
  OFFICE_SPACE: Briefcase,
  COMMERCIAL_BUILDING: Building2,
  AGRICULTURAL_LAND: Sprout,
}

export default function PostProperty() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditMode = Boolean(id)
  const { isAuthenticated, user } = useAuthStore()

  const [step, setStep] = useState(1)
  const [form, setForm] = useState(EMPTY)
  const [amenityInput, setAmenityInput] = useState('')
  const [success, setSuccess] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [stepError, setStepError] = useState('')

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
      setStepError(err.error || 'Failed to create listing')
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
    onError: (err) => setStepError(err.error || 'Failed to update listing'),
  })

  if (!isAuthenticated) {
    return (
      <div className="pt-32 text-center pb-24 bg-[#05070b] min-h-screen px-4">
        <p className="text-[#94a3b8] mb-4">Please sign in to {isEditMode ? 'edit this' : 'list a'} property</p>
        <Link to="/login" className="btn-primary">Sign in</Link>
      </div>
    )
  }

  if (isEditMode && existingProperty && user?.role !== 'ADMIN' && existingProperty.owner !== user?.id && existingProperty.owner?.id !== user?.id) {
    return (
      <div className="pt-32 text-center pb-24 bg-[#05070b] min-h-screen px-4">
        <AlertCircle size={48} className="text-[#3b82f6] mx-auto mb-4" />
        <p className="text-[#94a3b8] mb-4">You're not authorized to edit this listing.</p>
        <Link to="/my-listings" className="btn-primary">Back to My Properties</Link>
      </div>
    )
  }

  if (isEditMode && loadingProperty) {
    return <div className="pt-32 text-center pb-24 text-[#94a3b8] bg-[#05070b] min-h-screen">Loading listing…</div>
  }

  if (success) {
    return (
      <div className="pt-32 pb-28 text-center max-w-md mx-auto px-4 min-h-screen">
        <div className="w-16 h-16 rounded-full bg-[#3b82f6]/15 border border-[#3b82f6]/35 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={36} className="text-[#60a5fa]" />
        </div>
        <h2 className="text-2xl font-extrabold text-[#f4f7fc] mb-2">{isEditMode ? 'Property Updated!' : 'Property Listed!'}</h2>
        <p className="text-[#94a3b8] text-sm mb-6">
          {isEditMode ? 'Your changes have been saved.' : 'Your property is now live on Bharat Properties.'}
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/my-listings" className="btn-outline">My Properties</Link>
          {isEditMode ? (
            <Link to={`/properties/${id}`} className="btn-primary">View Listing</Link>
          ) : (
            <button onClick={() => { setSuccess(false); setForm(EMPTY); setStep(1) }} className="btn-primary">Add Another</button>
          )}
        </div>
      </div>
    )
  }

  const validateStep = (targetStep) => {
    setStepError('')
    if (targetStep === 2) {
      if (!form.state || !form.city || !form.location.trim()) {
        setStepError('Please fill in State, City, and Address / Locality.')
        return false
      }
    }
    if (targetStep === 3) {
      if (!form.title.trim() || !form.description.trim() || !form.price) {
        setStepError('Please enter a Title, Description, and Price.')
        return false
      }
    }
    return true
  }

  const nextStep = () => {
    if (!validateStep(step)) return
    setStep((s) => Math.min(5, s + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const prevStep = () => {
    setStepError('')
    if (step > 1) setStep((s) => s - 1)
    else navigate(-1)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setStepError('')
    if (!form.state || !form.city || !form.location.trim()) {
      setStep(2)
      setStepError('Please complete the location details.')
      return
    }
    if (!form.title.trim() || !form.description.trim() || !form.price) {
      setStep(3)
      setStepError('Please complete title, description, and price.')
      return
    }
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
  const currentMeta = STEP_META[step - 1]
  const progressPct = (step / STEP_META.length) * 100

  return (
    <div className="pt-16 min-h-screen bg-[#05070b] pb-28">
      <div className="max-w-xl mx-auto px-4 py-6 sm:py-8">
        {/* Top Guided Header (matching video 00:44–00:55) */}
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={prevStep}
            aria-label="Go back"
            className="w-9 h-9 rounded-full bg-[#0e131d] border border-[#20293a] flex items-center justify-center text-[#f4f7fc] hover:bg-[#161d2b] transition-colors"
          >
            <ArrowLeft size={17} />
          </button>
          <span className="text-sm font-extrabold text-[#f4f7fc]">
            {isEditMode ? 'Edit your property' : 'List your property'}
          </span>
          <span className="text-xs font-bold text-[#64748b]">
            {step} / {STEP_META.length}
          </span>
        </div>

        {/* Thin Coding-Blue Progress Bar */}
        <div className="h-1 w-full bg-[#161d2b] rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-[#3b82f6] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-[#64748b] mb-6">
          <span>Step {step} of {STEP_META.length} · <strong className="text-[#94a3b8]">{currentMeta.label}</strong></span>
          {isEditMode && (
            <span className="text-[#60a5fa] font-semibold">Editing</span>
          )}
        </div>

        {/* Step Heading */}
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-[#f4f7fc] tracking-tight">{currentMeta.title}</h1>
          <p className="text-xs sm:text-sm text-[#94a3b8] mt-1">{currentMeta.sub}</p>
        </div>

        {/* Step Quick Dots for Edit Mode or Fast Jumping */}
        <div className="flex gap-1.5 mb-6 overflow-x-auto pb-1 scrollbar-none">
          {STEP_META.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => { setStepError(''); setStep(m.id) }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border transition-colors ${
                step === m.id
                  ? 'bg-[#3b82f6]/15 text-[#60a5fa] border-[#3b82f6]/40'
                  : 'bg-[#0e131d] text-[#64748b] border-[#20293a] hover:text-[#f4f7fc]'
              }`}
            >
              {m.id}. {m.label}
            </button>
          ))}
        </div>

        {stepError && (
          <div role="alert" className="mb-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs sm:text-sm rounded-xl px-4 py-3">
            {stepError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* ─── STEP 1: Property Type Selection Cards (video 00:49–00:52) ─── */}
          {step === 1 && (
            <div className="space-y-2.5">
              {PROPERTY_TYPES.map((typeKey) => {
                const Icon = TYPE_ICONS[typeKey] || Building2
                const selected = form.type === typeKey
                return (
                  <button
                    key={typeKey}
                    type="button"
                    onClick={() => {
                      setForm((old) => ({ ...old, type: typeKey, bedrooms: '', bathrooms: '', details: {} }))
                      setStep(2)
                    }}
                    className={`w-full flex items-center gap-3.5 px-4 py-4 rounded-2xl border text-left transition-all ${
                      selected
                        ? 'bg-[#3b82f6] border-[#3b82f6] text-white shadow-lg shadow-blue-500/20'
                        : 'bg-[#0e131d] border-[#20293a] text-[#f4f7fc] hover:border-[#3b82f6]/50 hover:bg-[#161d2b]'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      selected ? 'bg-white/20 text-white' : 'bg-[#161d2b] text-[#60a5fa]'
                    }`}>
                      <Icon size={18} />
                    </div>
                    <span className="font-bold text-sm">{TYPE_LABELS[typeKey] || typeKey}</span>
                  </button>
                )
              })}
            </div>
          )}

          {/* ─── STEP 2: Location & Map Pin (video 00:53–00:58) ─── */}
          {step === 2 && (
            <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1.5">State *</label>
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
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1.5">City *</label>
                  <select {...inp('city')} required disabled={!form.state} className="input-field disabled:opacity-50">
                    <option value="">{form.state ? 'Select City' : 'Select State First'}</option>
                    {cityOptions.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="property-address" className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1.5">Area / Neighbourhood / Building *</label>
                <input id="property-address" {...inp('location')} required placeholder="e.g. Bandra West, Pali Hill" />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1.5">Pincode (optional)</label>
                <input {...inp('pincode')} placeholder="400050" />
              </div>

              <PropertyLocationPicker
                address={[form.location, form.city, form.state, form.pincode].filter(Boolean).join(', ')}
                lat={form.lat}
                lng={form.lng}
                onChange={(point) => setForm((current) => ({ ...current, ...point }))}
              />

              <button
                type="button"
                onClick={nextStep}
                className="btn-primary w-full justify-center py-3.5 text-sm rounded-xl"
              >
                Continue
              </button>
            </div>
          )}

          {/* ─── STEP 3: Title, Description, Price & Type Specs ─── */}
          {step === 3 && (
            <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1.5">Title *</label>
                <input {...inp('title')} required placeholder="e.g. 3BHK Flat in Andheri West" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-1.5">Description *</label>
                <textarea {...inp('description')} required rows={4} className="input-field resize-none" placeholder="Describe your property..." />
              </div>

              <PropertyTypeFields form={form} setForm={setForm} />

              <button
                type="button"
                onClick={nextStep}
                className="btn-primary w-full justify-center py-3.5 text-sm rounded-xl"
              >
                Continue
              </button>
            </div>
          )}

          {/* ─── STEP 4: Photos & Amenities ─── */}
          {step === 4 && (
            <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-5 space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-2">
                  Property Photos {form.images.length > 0 && <span className="text-[#64748b] font-normal">({form.images.length}/{photoLimit})</span>}
                </label>

                {uploadError && (
                  <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-lg px-3 py-2 mb-2">{uploadError}</div>
                )}

                {form.images.length > 0 && (
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    {form.images.map((url, idx) => (
                      <div key={url + idx} className="relative self-start rounded-xl overflow-hidden border border-[#20293a]">
                        <img src={url} alt={`Property photo ${idx + 1}`} className="block w-full h-24 object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/75 hover:bg-black text-white rounded-full flex items-center justify-center transition-colors"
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
                    className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-2xl py-8 px-4 cursor-pointer transition-colors ${
                      uploading ? 'border-[#20293a] bg-[#161d2b] cursor-wait' : 'border-[#20293a] hover:border-[#3b82f6]/60 hover:bg-[#161d2b]/60'
                    }`}
                  >
                    {uploading ? (
                      <>
                        <Loader2 size={22} className="text-[#3b82f6] animate-spin" />
                        <span className="text-sm text-[#94a3b8]">Uploading photos…</span>
                      </>
                    ) : (
                      <>
                        <ImagePlus size={22} className="text-[#60a5fa]" />
                        <span className="text-sm text-[#f4f7fc] font-bold">Click to upload photos</span>
                        <span className="text-xs text-[#64748b]">JPG, PNG — up to 10MB each, max {photoLimit} photos</span>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#94a3b8] mb-2">Amenities</label>
                <div className="flex gap-2 mb-2.5">
                  <input value={amenityInput} onChange={(e) => setAmenityInput(e.target.value)}
                    onKeyDown={(e) => e.key==='Enter' && (e.preventDefault(), addAmenity())}
                    className="input-field flex-1" placeholder="e.g. Swimming Pool, Parking" />
                  <button type="button" onClick={addAmenity} className="px-4 py-2 bg-[#161d2b] border border-[#20293a] hover:border-[#3b82f6] text-[#f4f7fc] rounded-xl text-sm font-bold">Add</button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {form.amenities.map((a,i) => (
                    <span key={i} className="tag">{a} <button type="button" onClick={() => removeAmenity(i)} className="ml-1 text-[#94a3b8] hover:text-[#f4f7fc]">×</button></span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={nextStep}
                className="btn-primary w-full justify-center py-3.5 text-sm rounded-xl"
              >
                Continue
              </button>
            </div>
          )}

          {/* ─── STEP 5: Contact Details & Publish ─── */}
          {step === 5 && (
            <div className="space-y-5">
              <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-5 space-y-4">
                <ListingContactFields
                  form={form}
                  setForm={setForm}
                  email={isEditMode ? (existingProperty?.owner?.id === user?.id ? user?.email : undefined) : user?.email}
                />

                {/* Listing Quick Summary */}
                <div className="rounded-xl bg-[#161d2b] border border-[#20293a] p-4 space-y-1.5 text-xs">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#60a5fa]">Summary</p>
                  <p className="font-bold text-sm text-[#f4f7fc]">{form.title || 'Untitled property'}</p>
                  <p className="text-[#94a3b8]">{TYPE_LABELS[form.type] || form.type} · {[form.location, form.city, form.state].filter(Boolean).join(', ')}</p>
                  {form.price && <p className="font-extrabold text-[#60a5fa] text-sm">{formatPrice(Number(form.price))}</p>}
                </div>

                <p className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-2.5">
                  Listing your property is completely free. No payment or limit.
                </p>

                <button
                  type="submit"
                  disabled={createMut.isPending || updateMut.isPending || uploading}
                  className="btn-primary w-full justify-center py-3.5 text-sm rounded-xl"
                >
                  {createMut.isPending || updateMut.isPending
                    ? (isEditMode ? 'Saving changes…' : 'Publishing…')
                    : uploading ? 'Uploading photos…' : (isEditMode ? 'Save Changes' : 'Publish Property')}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
