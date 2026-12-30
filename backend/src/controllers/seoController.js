import mongoose from 'mongoose'
import Property from '../models/Property.js'

const SITE_NAME = 'Bharat Properties'
const DEFAULT_SITE_URL = 'https://www.bharat-realestate.com'

const SEO_CITIES = [
  'mumbai', 'delhi', 'bengaluru', 'pune', 'hyderabad',
  'chennai', 'kolkata', 'ahmedabad', 'jaipur', 'noida',
  'gurugram', 'surat', 'nagpur', 'indore', 'lucknow',
]

const clientUrl = () => {
  if (process.env.PUBLIC_SITE_URL) return process.env.PUBLIC_SITE_URL.trim().replace(/\/$/, '')
  const configured = (process.env.CLIENT_URL || '')
    .split(',')
    .map((u) => u.trim().replace(/\/$/, ''))
    .filter(Boolean)
  const prod = configured.find((u) => /^https:\/\//.test(u) && !/vercel\.app$/i.test(u))
  return prod || DEFAULT_SITE_URL
}

const escapeXml = (str = '') =>
  String(str).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]))

const escapeHtml = escapeXml

const formatPriceServer = (price) => {
  const n = Number(price) || 0
  if (n >= 10000000) return `Rs ${(n / 10000000).toFixed(2)} Cr`
  if (n >= 100000)   return `Rs ${(n / 100000).toFixed(2)} L`
  return `Rs ${n.toLocaleString('en-IN')}`
}

// Dynamic XML sitemap listing static pages, city landing pages, and active properties
export const getSitemap = async (req, res, next) => {
  try {
    const base = clientUrl()
    const staticPaths = ['', '/properties', '/map', '/support', '/about', '/contact', '/privacy', '/terms', '/refund']
    const properties = await Property.find({ status: 'ACTIVE' }).select('_id updatedAt city').lean()

    const dynamicCitySlugs = new Set(SEO_CITIES)
    for (const p of properties) {
      if (p.city) {
        const slug = String(p.city).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
        if (slug) dynamicCitySlugs.add(slug)
      }
    }

    const urls = [
      ...staticPaths.map((p) => `  <url><loc>${escapeXml(base + p)}</loc></url>`),
      ...[...dynamicCitySlugs].map((slug) => `  <url><loc>${escapeXml(`${base}/properties/city/${slug}`)}</loc></url>`),
      ...properties.map((p) =>
        `  <url><loc>${escapeXml(`${base}/properties/${p._id}`)}</loc><lastmod>${new Date(p.updatedAt || Date.now()).toISOString()}</lastmod></url>`
      ),
    ]

    res.set('Content-Type', 'application/xml')
    res.set('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400')
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
    )
  } catch (err) { next(err) }
}

const renderShell = ({ title, description, image, url, jsonLd }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<link rel="canonical" href="${escapeHtml(url)}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="${SITE_NAME}" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:url" content="${escapeHtml(url)}" />
${image ? `<meta property="og:image" content="${escapeHtml(image)}" />` : ''}
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(title)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
${image ? `<meta name="twitter:image" content="${escapeHtml(image)}" />` : ''}
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
</head>
<body>
<h1>${escapeHtml(title)}</h1>
<p>${escapeHtml(description)}</p>
<p><a href="${escapeHtml(url)}">View on ${SITE_NAME}</a></p>
</body>
</html>`

export const prerenderProperty = async (req, res, next) => {
  try {
    const base = clientUrl()
    const id = req.params.id
    const url = `${base}/properties/${id}`

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(404).set('Content-Type', 'text/html')
      return res.send(renderShell({
        title: `Property not found | ${SITE_NAME}`,
        description: 'This listing may have been removed or sold.',
        url,
      }))
    }

    const property = await Property.findById(id).lean()

    if (!property || !['ACTIVE', 'SOLD'].includes(property.status)) {
      res.status(404).set('Content-Type', 'text/html')
      return res.send(renderShell({
        title: `Property not found | ${SITE_NAME}`,
        description: 'This listing may have been removed or sold.',
        url,
      }))
    }

    const bhk = property.bedrooms ? `${property.bedrooms} BHK ` : ''
    const title = `${property.title} — ${formatPriceServer(property.price)} | ${SITE_NAME}`
    const description = `${bhk}${(property.type || 'Property').toLowerCase()} in ${property.location}, ${property.city}. ${property.areaSqft ? property.areaSqft + ' sq.ft — ' : ''}${formatPriceServer(property.price)}.`

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: property.title,
      description,
      url,
      image: property.images?.[0],
      datePosted: property.createdAt ? new Date(property.createdAt).toISOString() : undefined,
      offers: {
        '@type': 'Offer',
        price: Number(property.price) || 0,
        priceCurrency: 'INR',
        availability: property.status === 'SOLD' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: property.location,
        addressLocality: property.city,
        addressRegion: property.state,
        postalCode: property.pincode || undefined,
        addressCountry: 'IN',
      },
    }

    res.set('Content-Type', 'text/html')
    res.send(renderShell({ title, description, image: property.images?.[0] || `${base}/og-image.jpg`, url, jsonLd }))
  } catch (err) { next(err) }
}

export const prerenderGeneric = (req, res) => {
  const base = clientUrl()
  const path = req.originalUrl.replace(/^\/prerender/, '') || '/'
  const url = `${base}${path}`
  res.set('Content-Type', 'text/html')
  res.send(renderShell({
    title: `${SITE_NAME} — Buy & Sell Property in India`,
    description: 'Find verified apartments, villas, plots and commercial properties for sale across major Indian cities.',
    image: `${base}/og-image.jpg`,
    url,
  }))
}
