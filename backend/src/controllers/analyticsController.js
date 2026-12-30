import mongoose from 'mongoose'
import Property from '../models/Property.js'
import User from '../models/User.js'
import Inquiry from '../models/Inquiry.js'
import AnalyticsEvent from '../models/AnalyticsEvent.js'

const ALLOWED_EVENTS = new Set(['page_view', 'property_view', 'search', 'register', 'inquiry', 'whatsapp_click'])

// POST /api/analytics/event — privacy-first consent-gated event ingestion
export const recordEvent = async (req, res, next) => {
  try {
    const { type, visitorId, propertyId, path, city, query } = req.body || {}
    if (!type || !ALLOWED_EVENTS.has(type)) {
      return res.status(400).json({ error: 'Invalid analytics event type' })
    }

    const doc = {
      type,
      visitorId: typeof visitorId === 'string' ? visitorId.trim().slice(0, 80) : null,
      propertyId: propertyId && mongoose.Types.ObjectId.isValid(propertyId) ? propertyId : null,
      path: typeof path === 'string' ? path.trim().slice(0, 200) : '',
      city: typeof city === 'string' ? city.trim().slice(0, 80) : '',
      query: typeof query === 'string' ? query.trim().slice(0, 120) : '',
    }

    await AnalyticsEvent.create(doc)
    res.status(204).end()
  } catch (err) { next(err) }
}

// GET /api/analytics/overview — admin-only dashboard summary
export const getOverview = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

    const [
      totalProperties,
      activeProperties,
      soldProperties,
      totalUsers,
      totalInquiries,
      unreadInquiries,
      propertiesByCity,
      propertiesByType,
      propertiesByState,
      recentInquiries,
      listingsPerMonth,
      eventCounts,
      uniqueVisitorsAgg,
    ] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ status: 'ACTIVE' }),
      Property.countDocuments({ status: 'SOLD' }),
      User.countDocuments(),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ read: false }),

      Property.aggregate([
        { $group: { _id: '$city', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),

      Property.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      Property.aggregate([
        { $group: { _id: '$state', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),

      Inquiry.find().sort({ createdAt: -1 }).limit(5).populate('property', 'title city'),

      Property.aggregate([
        {
          $match: {
            createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5)) },
          },
        },
        {
          $group: {
            _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),

      AnalyticsEvent.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),

      AnalyticsEvent.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo }, visitorId: { $ne: null } } },
        { $group: { _id: '$visitorId' } },
        { $count: 'count' },
      ]),
    ])

    const counts = Object.fromEntries(eventCounts.map((e) => [e._id, e.count]))
    const propertyViews = counts.property_view || 0
    const inquiriesTracked = counts.inquiry || 0
    const whatsappClicks = counts.whatsapp_click || 0
    const leads = inquiriesTracked + whatsappClicks

    res.json({
      totals: {
        properties: totalProperties,
        active: activeProperties,
        sold: soldProperties,
        users: totalUsers,
        inquiries: totalInquiries,
        unreadInquiries,
      },
      engagement30d: {
        uniqueVisitors: uniqueVisitorsAgg[0]?.count || 0,
        pageViews: counts.page_view || 0,
        propertyViews,
        searches: counts.search || 0,
        registrations: counts.register || 0,
        inquiries: inquiriesTracked,
        whatsappClicks,
        leadConversionRate: propertyViews > 0 ? Number(((leads / propertyViews) * 100).toFixed(2)) : 0,
      },
      byCity: propertiesByCity.map((c) => ({ city: c._id || 'Unknown', count: c.count })),
      byType: propertiesByType.map((t) => ({ type: t._id, count: t.count })),
      byState: propertiesByState.map((s) => ({ state: s._id || 'Unknown', count: s.count })),
      recentInquiries,
      listingsPerMonth: listingsPerMonth.map((m) => ({
        label: `${m._id.month}/${m._id.year}`,
        count: m.count,
      })),
    })
  } catch (err) { next(err) }
}
