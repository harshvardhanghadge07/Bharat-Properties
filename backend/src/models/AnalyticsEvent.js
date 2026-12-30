import mongoose from 'mongoose'

const analyticsEventSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['page_view', 'property_view', 'search', 'register', 'inquiry', 'whatsapp_click'],
    index: true,
  },
  // Anonymized client session/visitor identifier (only set after cookie consent)
  visitorId: { type: String, maxlength: 80, default: null, index: true },
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', default: null, index: true },
  path: { type: String, maxlength: 200, default: '' },
  city: { type: String, maxlength: 80, default: '' },
  query: { type: String, maxlength: 120, default: '' },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 180 }, // 180-day TTL
})

analyticsEventSchema.index({ type: 1, createdAt: -1 })

export default mongoose.model('AnalyticsEvent', analyticsEventSchema)
