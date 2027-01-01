import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Building2, MapPin } from 'lucide-react'
import { propertyApi } from '../services/api'
import PropertyCard3D from '../components/3d/PropertyCard3D'
import Skeleton from '../components/ui/Skeleton'
import useSEO from '../hooks/useSEO'

const POPULAR_CITIES = [
  { name: 'Mumbai', slug: 'mumbai' },
  { name: 'Delhi', slug: 'delhi' },
  { name: 'Bengaluru', slug: 'bengaluru' },
  { name: 'Pune', slug: 'pune' },
  { name: 'Hyderabad', slug: 'hyderabad' },
  { name: 'Chennai', slug: 'chennai' },
  { name: 'Kolkata', slug: 'kolkata' },
  { name: 'Ahmedabad', slug: 'ahmedabad' },
  { name: 'Jaipur', slug: 'jaipur' },
  { name: 'Nagpur', slug: 'nagpur' },
]

function formatCityName(slug = '') {
  return String(slug)
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

export default function CityProperties() {
  const { citySlug = '' } = useParams()
  const cityName = formatCityName(citySlug)
  const canonicalUrl = `https://www.bharat-realestate.com/properties/city/${encodeURIComponent(citySlug.toLowerCase())}`

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['city-properties', cityName],
    queryFn: ({ signal }) =>
      propertyApi.getAll({ status: 'ACTIVE', city: cityName, limit: 24 }, { signal }),
    enabled: Boolean(cityName),
  })

  const properties = data?.properties || []
  const total = data?.pagination?.total || properties.length

  useSEO({
    title: `Properties for Sale in ${cityName} | Bharat Properties`,
    description: `Browse ${total || 'verified'} apartments, villas, plots and commercial properties for sale in ${cityName}, India directly from owners.`,
    url: canonicalUrl,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: `Properties for Sale in ${cityName}`,
          description: `Verified real estate listings for sale in ${cityName}, India.`,
          url: canonicalUrl,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.bharat-realestate.com/' },
            { '@type': 'ListItem', position: 2, name: 'Properties', item: 'https://www.bharat-realestate.com/properties' },
            { '@type': 'ListItem', position: 3, name: cityName, item: canonicalUrl },
          ],
        },
      ],
    },
  })

  return (
    <main className="estate-listings pt-16 min-h-screen">
      <div className="estate-container py-8">
        <nav className="text-xs text-[#64748b] mb-5 flex items-center gap-2" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-[#60a5fa]">Home</Link>
          <span>/</span>
          <Link to="/properties" className="hover:text-[#60a5fa]">Properties</Link>
          <span>/</span>
          <span className="text-[#f4f7fc] font-semibold">{cityName}</span>
        </nav>

        <header className="mb-6">
          <p className="estate-eyebrow inline-flex items-center gap-1.5 mb-2">
            <MapPin size={12} /> {cityName}, India
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#f4f7fc] tracking-tight">
            Properties for Sale in {cityName}
          </h1>
          <p className="text-sm text-[#94a3b8] mt-2 max-w-2xl">
            Explore verified apartments, houses, villas, plots and commercial spaces listed directly by owners in {cityName}.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <Link to={`/properties?city=${encodeURIComponent(cityName)}`} className="btn-primary text-xs px-4 py-2">
              Filter listings in {cityName} <ArrowUpRight size={14} />
            </Link>
            <Link to="/map" className="btn-outline text-xs px-4 py-2">
              View nearby map
            </Link>
          </div>
        </header>

        {isLoading ? (
          <div className="estate-property-grid">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-80 rounded-2xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="estate-empty" role="status">
            <Building2 size={28} strokeWidth={1.2} />
            <h3>Couldn’t load listings in {cityName}</h3>
            <button type="button" onClick={() => refetch()} className="estate-text-link">
              Try again <ArrowUpRight size={15} />
            </button>
          </div>
        ) : properties.length ? (
          <>
            <p className="text-xs font-semibold text-[#94a3b8] mb-4">
              Showing {properties.length} of {total} active {total === 1 ? 'listing' : 'listings'} in {cityName}
            </p>
            <div className="estate-property-grid">
              {properties.map((property) => (
                <PropertyCard3D key={property.id} property={property} />
              ))}
            </div>
          </>
        ) : (
          <div className="estate-empty">
            <Building2 size={28} strokeWidth={1.2} />
            <h3>No active listings in {cityName} yet</h3>
            <p>Explore other Indian cities or post the first property in {cityName}.</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <Link to="/properties" className="btn-outline text-xs px-4 py-2">Browse all cities</Link>
              <Link to="/post-property" className="btn-primary text-xs px-4 py-2">List a property</Link>
            </div>
          </div>
        )}

        {/* Internal linking across major Indian cities */}
        <section className="mt-12 pt-8 border-t border-[#20293a]" aria-labelledby="other-cities-heading">
          <h2 id="other-cities-heading" className="text-lg font-extrabold text-[#f4f7fc] mb-4">
            Explore Properties in Other Cities
          </h2>
          <div className="flex flex-wrap gap-2">
            {POPULAR_CITIES.map((city) => (
              <Link
                key={city.slug}
                to={`/properties/city/${city.slug}`}
                className={`text-xs font-semibold px-3.5 py-2 rounded-full border transition-colors ${
                  city.slug === citySlug.toLowerCase()
                    ? 'bg-[#3b82f6] text-white border-[#3b82f6]'
                    : 'bg-[#0e131d] border-[#20293a] text-[#94a3b8] hover:text-[#f4f7fc] hover:border-[#3b82f6]/50'
                }`}
              >
                {city.name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
