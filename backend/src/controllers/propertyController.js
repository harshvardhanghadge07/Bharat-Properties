import mongoose from 'mongoose'
import Property from '../models/Property.js'
import Inquiry from '../models/Inquiry.js'
import { prepareListing, typeFilter } from '../utils/listingValidation.js'
import { escapeRegex } from '../utils/sanitize.js'
import { logSecurityEvent } from '../utils/securityLogger.js'
const PHOTO_LIMIT = 5
const SALE_STATUSES = ['ACTIVE', 'SOLD']
const LIST_CACHE_TTL_MS = 2 * 60 * 1000 // 2 min (cleared immediately on create/update/delete)
const listCache = new Map()
const clearListCache = () => listCache.clear()

const validateListing = (body) => {
  if ('status' in body && !SALE_STATUSES.includes(body.status)) {
    return 'Only for-sale and sold listings are supported.'
  }
  if ('lat' in body || 'lng' in body) {
    if (body.lat === null && body.lng === null) return null
    if (typeof body.lat !== 'number' || !Number.isFinite(body.lat) || Math.abs(body.lat) > 90 ||
        typeof body.lng !== 'number' || !Number.isFinite(body.lng) || Math.abs(body.lng) > 180) {
      return 'Choose a valid map location with both latitude and longitude, or remove the pin.'
    }
  }
  return null
}

// Fields any listing owner may set from their own post/edit form
const OWNER_EDITABLE_FIELDS = [
  'title', 'description', 'price', 'type', 'location', 'city', 'state',
  'pincode', 'bedrooms', 'bathrooms', 'areaSqft', 'images', 'amenities', 'lat', 'lng', 'whatsappNumber', 'details',
]
// Additional fields only an admin may set (curation/moderation controls —
// matches what Admin/ManageListings.jsx's form actually sends).
// Deliberately excludes `owner` and `views`: nothing in the app has a
// legitimate reason to set those through this endpoint.
const ADMIN_ONLY_FIELDS = ['status', 'featured']

// Whitelists req.body down to only the fields this user is allowed to set,
// so a crafted request body (e.g. `{ featured: true }` from a non-admin)
// can't slip in fields that aren't exposed in their own form.
const pickEditableFields = (body, user) => {
  const allowed = user.role === 'ADMIN' ? [...OWNER_EDITABLE_FIELDS, ...ADMIN_ONLY_FIELDS] : OWNER_EDITABLE_FIELDS
  const picked = {}
  for (const key of allowed) {
    if (key in body) picked[key] = body[key]
  }
  return picked
}

export const getProperties = async (req, res, next) => {
  try {
    const cacheKey = req.originalUrl
    const cached = listCache.get(cacheKey)
    if (cached && Date.now() - cached.time < LIST_CACHE_TTL_MS) {
      res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300')
      return res.json(cached.payload)
    }

    const {
      search, city, state, type, status, minPrice, maxPrice,
      featured, bedrooms, page = 1, limit = 12, sort = 'createdAt',
      minLat, maxLat, minLng, maxLng,
    } = req.query

    const filter = {}

    if (status && !SALE_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Only for-sale and sold listings are supported.' })
    }

    if (typeof search === 'string' && search.trim()) filter.$text = { $search: search.trim().slice(0, 120) }
    if (typeof city === 'string' && city.trim())     filter.city  = { $regex: escapeRegex(city.trim().slice(0, 80)), $options: 'i' }
    if (typeof state === 'string' && state.trim())   filter.state = { $regex: escapeRegex(state.trim().slice(0, 80)), $options: 'i' }
    if (typeof type === 'string' && type.trim())     filter.type  = typeFilter(type)
    if (status) filter.status = status
    else        filter.status = 'ACTIVE'
    if (featured !== undefined) filter.featured = featured === 'true'
    if (bedrooms) filter.bedrooms = parseInt(bedrooms)
    if (minPrice || maxPrice) {
      filter.price = {}
      if (minPrice) filter.price.$gte = parseFloat(minPrice)
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice)
    }

    // Spatial bounding box filter (from Map Draw)
    if (minLat && maxLat) {
      filter.lat = { $gte: parseFloat(minLat), $lte: parseFloat(maxLat) }
    }
    if (minLng && maxLng) {
      filter.lng = { $gte: parseFloat(minLng), $lte: parseFloat(maxLng) }
    }

    const sortObj =
      sort === 'price_asc'  ? { price:  1 } :
      sort === 'price_desc' ? { price: -1 } :
                              { createdAt: -1 }

    const pageNum = Math.max(1, parseInt(page, 10) || 1)
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 12))
    const skip = (pageNum - 1) * limitNum

    const [total, properties] = await Promise.all([
      Property.countDocuments(filter),
      Property.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .populate('owner', 'name phone emailVerified phoneVerified')
        .lean(),
    ])

    const payload = {
      properties,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    }
    if (listCache.size > 100) listCache.clear()
    listCache.set(cacheKey, { time: Date.now(), payload })

    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300')
    res.json(payload)
  } catch (err) { next(err) }
}

export const getProperty = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid property ID' })
    }
    const property = await Property.findById(req.params.id)
      .populate('owner', 'name phone emailVerified phoneVerified createdAt')
    if (!property) return res.status(404).json({ error: 'Property not found' })
    const canManage = req.user && (req.user.role === 'ADMIN' || String(property.owner?._id || property.owner) === String(req.user._id))
    if (!SALE_STATUSES.includes(property.status) && !canManage) {
      return res.status(404).json({ error: 'Property not found' })
    }

    // Track views atomically without blocking the HTTP response on property.save()
    const isOwnerViewing = req.user && String(property.owner?._id || property.owner) === String(req.user._id)
    if (!isOwnerViewing) {
      property.views = (property.views || 0) + 1
      Property.updateOne({ _id: property._id }, { $inc: { views: 1 } }).catch(() => {})
    }

    res.json(property.toObject())
  } catch (err) { next(err) }
}

export const getFeaturedProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ featured: true, status: 'ACTIVE' })
      .sort({ createdAt: -1 }).limit(6)
      .populate('owner', 'name phone emailVerified phoneVerified')
      .lean()
    res.json(properties)
  } catch (err) { next(err) }
}

export const getStats = async (req, res, next) => {
  try {
    const [total, active, sold, cities, states] = await Promise.all([
      Property.countDocuments({ status: { $in: SALE_STATUSES } }),
      Property.countDocuments({ status: 'ACTIVE' }),
      Property.countDocuments({ status: 'SOLD' }),
      Property.distinct('city', { status: { $in: SALE_STATUSES } }),
      Property.distinct('state', { status: { $in: SALE_STATUSES } }),
    ])
    res.json({ total, active, sold, cities: cities.length, states: states.length })
  } catch (err) { next(err) }
}

// Get listings owned by the logged-in user, with seller-facing stats
// (views come straight off the Property doc; inquiry counts are aggregated)
export const getMyProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ owner: req.user._id }).sort({ createdAt: -1 }).lean()

    const inquiryCounts = await Inquiry.aggregate([
      { $match: { property: { $in: properties.map((p) => p._id) } } },
      { $group: { _id: '$property', count: { $sum: 1 } } },
    ])
    const countByProperty = Object.fromEntries(inquiryCounts.map((c) => [String(c._id), c.count]))

    const withStats = properties.map((p) => ({
      ...p,
      inquiryCount: countByProperty[String(p._id)] || 0,
    }))

    res.json(withStats)
  } catch (err) { next(err) }
}

export const createProperty = async (req, res, next) => {
  try {
    const validationError = validateListing(req.body)
    if (validationError) return res.status(400).json({ error: validationError })
    const photoLimit = PHOTO_LIMIT
    if (Array.isArray(req.body.images) && req.body.images.length > photoLimit) {
      return res.status(400).json({
        error: `You can upload up to ${photoLimit} photos per listing. Please remove some photos.`,
        photoLimit,
      })
    }

    const property = await Property.create({ ...prepareListing(pickEditableFields(req.body, req.user)), owner: req.user._id })
    clearListCache()

    res.status(201).json(property)
  } catch (err) { next(err) }
}

export const updateProperty = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid property ID' })
    }
    const property = await Property.findById(req.params.id)
    if (!property) return res.status(404).json({ error: 'Property not found' })

    // Only owner or admin can edit
    if (req.user.role !== 'ADMIN' && String(property.owner) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Not authorized to edit this listing' })
    }

    const validationError = validateListing(req.body)
    if (validationError) return res.status(400).json({ error: validationError })

    if (Array.isArray(req.body.images)) {
      const photoLimit = PHOTO_LIMIT
      if (req.body.images.length > photoLimit) {
        return res.status(400).json({
          error: `You can upload up to ${photoLimit} photos per listing. Please remove some photos.`,
          photoLimit,
        })
      }
    }

    Object.assign(property, prepareListing(pickEditableFields(req.body, req.user), property))
    await property.save()
    clearListCache()
    res.json(property)
  } catch (err) { next(err) }
}

export const deleteProperty = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid property ID' })
    }
    const property = await Property.findById(req.params.id)
    if (!property) return res.status(404).json({ error: 'Property not found' })

    if (req.user.role !== 'ADMIN' && String(property.owner) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Not authorized to delete this listing' })
    }

    await property.deleteOne()
    clearListCache()
    logSecurityEvent('PROPERTY_DELETED', {
      propertyId: String(property._id),
      actorId: String(req.user._id),
      actorRole: req.user.role,
      ip: req.ip,
    })

    res.json({ message: 'Property deleted successfully' })
  } catch (err) { next(err) }
}
