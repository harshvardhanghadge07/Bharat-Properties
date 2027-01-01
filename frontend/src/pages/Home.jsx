import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Building2, Home as HomeIcon, Trees, Store, Heart } from 'lucide-react'
import HeroSection from '../components/sections/HeroSection'
import FeaturedProperties from '../components/sections/FeaturedProperties'
import CTABanner from '../components/sections/CTABanner'
import HomeFaqSection, { HOME_FAQS } from '../components/sections/HomeFaqSection'
import PropertyCard3D from '../components/3d/PropertyCard3D'
import Skeleton from '../components/ui/Skeleton'
import { propertyApi, favoriteApi } from '../services/api'
import useHomeProperties from '../hooks/useHomeProperties'
import useSEO from '../hooks/useSEO'
import { useAuthStore } from '../store/useAuthStore'

const collections = [
  { label: 'All', type: '', Icon: Building2 },
  { label: 'Apartments', type: 'APARTMENT', Icon: Building2 },
  { label: 'Houses / Villas', type: 'VILLA', Icon: HomeIcon },
  { label: 'Plots', type: 'PLOT', Icon: Trees },
  { label: 'Commercial', type: 'COMMERCIAL_BUILDING', Icon: Store },
]

export default function Home() {
  const { isAuthenticated } = useAuthStore()
  const [selectedType, setSelectedType] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')

  useSEO({
    title: 'Bharat Properties – Buy & Sell Verified Property Across India',
    description:
      'Find verified apartments, villas, plots, and commercial properties directly from owners across India. Explore our 5 km nearby map and Ask Bharat AI.',
    url: 'https://www.bharat-realestate.com/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          name: 'Bharat Properties',
          url: 'https://www.bharat-realestate.com/',
          logo: 'https://www.bharat-realestate.com/og-image.jpg',
          areaServed: { '@type': 'Country', name: 'India' },
        },
        {
          '@type': 'WebSite',
          name: 'Bharat Properties',
          url: 'https://www.bharat-realestate.com/',
          potentialAction: {
            '@type': 'SearchAction',
            target: 'https://www.bharat-realestate.com/properties?search={search_term_string}',
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: HOME_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        },
      ],
    },
  })

  const isDefaultView = !selectedType && sortBy === 'createdAt'

  // Share the default active-listings request with FeaturedProperties so Home only makes 1 initial API call
  const sharedHome = useHomeProperties()

  const filteredQuery = useQuery({
    queryKey: ['home-all-properties', selectedType, sortBy],
    queryFn: ({ signal }) =>
      propertyApi.getAll(
        { status: 'ACTIVE', type: selectedType || undefined, sort: sortBy, limit: 6 },
        { signal }
      ),
    enabled: !isDefaultView,
  })

  const { data: savedProperties, isLoading: loadingSaved } = useQuery({
    queryKey: ['my-favorites'],
    queryFn: favoriteApi.getAll,
    enabled: isAuthenticated,
  })

  const loadingAll = isDefaultView ? sharedHome.isLoading : filteredQuery.isLoading
  const sharedPage = sharedHome.data?.pages?.[0]
  const allList = isDefaultView
    ? (sharedPage?.properties || []).slice(0, 6)
    : filteredQuery.data?.properties || []
  const totalCount = isDefaultView
    ? sharedPage?.pagination?.total || allList.length
    : filteredQuery.data?.pagination?.total || allList.length

  return (
    <main className="estate-home">
      <HeroSection />
      <FeaturedProperties />
      <CTABanner />

      {/* ─── All Properties Section (matching video 00:01–00:18) ─── */}
      <section className="estate-container py-6" aria-labelledby="all-deals-heading">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <h2 id="all-deals-heading" className="text-xl sm:text-2xl font-extrabold text-[#f4f7fc] tracking-tight">
              All properties
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">{totalCount} active listings</p>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort home listings"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#0e131d] border border-[#20293a] text-[#f4f7fc] text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-[#3b82f6]"
            >
              <option value="createdAt">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <Link to="/properties" className="estate-text-link text-xs">
              Browse all <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4 scrollbar-none">
          {collections.map(({ label, type, Icon }) => {
            const active = selectedType === type
            return (
              <button
                key={label}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                  active
                    ? 'bg-[#f4f7fc] text-[#05070b] border-transparent'
                    : 'bg-[#0e131d] text-[#94a3b8] border-[#20293a] hover:text-[#f4f7fc] hover:border-[#3b82f6]/45'
                }`}
              >
                <Icon size={13} />
                {label}
              </button>
            )
          })}
        </div>

        {loadingAll ? (
          <div className="estate-property-grid">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-80 rounded-2xl" />
            ))}
          </div>
        ) : allList.length ? (
          <div className="estate-property-grid">
            {allList.map((property) => (
              <PropertyCard3D key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="estate-empty">
            <Building2 size={28} strokeWidth={1.2} />
            <h3>No listings in this category yet</h3>
            <p>Try another property type or view all properties.</p>
          </div>
        )}
      </section>

      {/* ─── Liked / Saved Properties Section (requested by user) ─── */}
      <section className="estate-container py-6" aria-labelledby="liked-heading">
        <div className="estate-section-heading">
          <div>
            <p className="estate-eyebrow mb-1">Your Watchlist</p>
            <h2 id="liked-heading">Liked properties</h2>
          </div>
          <Link to="/favorites" className="estate-text-link">
            View saved <ArrowUpRight size={15} />
          </Link>
        </div>

        {isAuthenticated ? (
          loadingSaved ? (
            <div className="estate-property-grid">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-72 rounded-2xl" />
              ))}
            </div>
          ) : savedProperties?.length ? (
            <div className="estate-property-grid">
              {savedProperties.slice(0, 3).map((property) => (
                <PropertyCard3D key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="estate-empty">
              <div className="w-12 h-12 rounded-full bg-[#161d2b] border border-[#20293a] flex items-center justify-center text-[#60a5fa]">
                <Heart size={22} />
              </div>
              <h3>Nothing saved yet</h3>
              <p>Tap the heart on any property to save it here.</p>
              <Link to="/properties" className="btn-primary text-xs px-4 py-2 mt-1">
                Browse properties
              </Link>
            </div>
          )
        ) : (
          <div className="estate-empty">
            <div className="w-12 h-12 rounded-full bg-[#161d2b] border border-[#20293a] flex items-center justify-center text-[#60a5fa]">
              <Heart size={22} />
            </div>
            <h3>Save properties you like</h3>
            <p>Sign in and tap the heart icon on any listing to keep track of your favorites.</p>
            <Link to="/login" className="btn-primary text-xs px-4 py-2 mt-1">
              Sign in to save
            </Link>
          </div>
        )}
      </section>

      <HomeFaqSection />
    </main>
  )
}
