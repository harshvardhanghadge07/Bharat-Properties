import { getPropertyConfig, normalizePropertyType } from '../utils/propertyFields'
import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { SlidersHorizontal, Grid3x3, List, X, ChevronDown } from 'lucide-react'
import { propertyApi } from '../services/api'
import PropertyCard3D from '../components/3d/PropertyCard3D'
import PropertyListItem from '../components/ui/PropertyListItem'
import Skeleton from '../components/ui/Skeleton'
import { PROPERTY_TYPES, TYPE_LABELS } from '../utils/helpers'
import { ALL_STATES, getCitiesByState, ALL_CITIES } from '../utils/indiaData'
import CityAutocomplete from '../components/ui/CityAutocomplete'
import useSEO from '../hooks/useSEO'

const PRICE_RANGES = [
  { label: 'Under ₹50L',    min: 0,         max: 5000000 },
  { label: '₹50L – ₹1Cr',  min: 5000000,   max: 10000000 },
  { label: '₹1Cr – ₹2Cr',  min: 10000000,  max: 20000000 },
  { label: '₹2Cr – ₹5Cr',  min: 20000000,  max: 50000000 },
  { label: 'Above ₹5Cr',   min: 50000000,  max: 999999999 },
]

export default function Properties() {
  const [params, setParams]     = useSearchParams()
  const [viewMode, setViewMode] = useState('grid')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useSEO({
    title: 'Browse Properties in India | Bharat Properties',
    description: 'Search verified apartments, villas, plots and commercial properties for sale across major Indian cities. Filter by city, price, and property type.',
    url: `${window.location.origin}/properties`,
  })

  const filters = {
    search:   params.get('search') || '',
    city:     params.get('city')   || '',
    state:    params.get('state')  || '',
    type:     normalizePropertyType(params.get('type') || ''),
    status:   params.get('status') === 'SOLD' ? 'SOLD' : 'ACTIVE',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    bedrooms: !params.get('type') || getPropertyConfig(params.get('type')).bedrooms ? params.get('bedrooms') || '' : '',
    featured: params.get('featured') || '',
    page:     parseInt(params.get('page') || '1'),
    sort:     params.get('sort') || 'createdAt',
    limit:    12,
  }

  const queryClient = useQueryClient()
  const isDefaultListingQuery =
    !filters.search &&
    !filters.city &&
    !filters.state &&
    !filters.type &&
    filters.status === 'ACTIVE' &&
    !filters.minPrice &&
    !filters.maxPrice &&
    !filters.bedrooms &&
    !filters.featured &&
    filters.page === 1 &&
    filters.sort === 'createdAt'

  const { data, isLoading, isFetching, isPlaceholderData, isError, refetch } = useQuery({
    queryKey: ['properties', filters],
    queryFn: ({ signal }) => propertyApi.getAll(filters, { signal }),
    placeholderData: keepPreviousData,
    initialData: () =>
      isDefaultListingQuery ? queryClient.getQueryData(['properties', 'home'])?.pages?.[0] : undefined,
    initialDataUpdatedAt: () =>
      isDefaultListingQuery ? queryClient.getQueryState(['properties', 'home'])?.dataUpdatedAt : undefined,
  })

  const setFilter = (key, val) => setFilters({ [key]: val })

  const setFilters = (updates) => {
    const next = new URLSearchParams(params)
    if (updates.type && !getPropertyConfig(updates.type).bedrooms) next.delete('bedrooms')
    Object.entries(updates).forEach(([key, val]) => {
      if (val) next.set(key, val)
      else next.delete(key)
    })
    if (!Object.prototype.hasOwnProperty.call(updates, 'page')) next.set('page', '1')
    setParams(next)
  }

  const clearAll = () => setParams(new URLSearchParams())

  const activeCount = [filters.city, filters.type, filters.minPrice, filters.bedrooms].filter(Boolean).length

  return (
    <div className="estate-listings pt-16 min-h-screen">
      <div className="estate-listings-heading estate-container">
        <p className="estate-eyebrow">Explore the collection · Bharat Properties</p>
        <h1>A space for every chapter.</h1>
        <p>Discover homes, land, and new possibilities across India.</p>
      </div>
      <div className="bg-[#05070b]/90 backdrop-blur-md border-y border-[#20293a] sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-[#0e131d] border border-[#20293a] rounded-lg text-sm font-semibold text-[#f4f7fc] hover:border-[#3b82f6]/50 transition-colors w-full sm:w-auto justify-center sm:justify-start"
            >
              <SlidersHorizontal size={15} className="text-[#3b82f6]" />
              Filters
              {activeCount > 0 && (
                <span className="w-5 h-5 bg-[#3b82f6] text-white text-xs font-extrabold rounded-full flex items-center justify-center">{activeCount}</span>
              )}
            </button>
            {activeCount > 0 && (
              <button onClick={clearAll} className="text-xs text-[#94a3b8] hover:text-[#3b82f6] flex items-center gap-1 shrink-0 font-semibold">
                <X size={12} /> Clear all
              </button>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 text-sm text-[#94a3b8] w-full sm:w-auto">
            {!isLoading && !isError && <span className="hidden sm:inline-block whitespace-nowrap font-medium">{data?.pagination?.total || 0} properties</span>}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                aria-label="Sort properties"
                value={filters.sort}
                onChange={(e) => setFilter('sort', e.target.value)}
                className="flex-1 sm:flex-none bg-[#0e131d] border border-[#20293a] text-[#f4f7fc] rounded-lg px-3 py-2 sm:py-1.5 text-sm font-medium focus:outline-none focus:border-[#3b82f6]"
              >
                <option value="createdAt">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
              <div className="flex border border-[#20293a] bg-[#0e131d] rounded-lg overflow-hidden shrink-0">
                <button onClick={() => setViewMode('grid')} className={`p-2.5 sm:p-2 transition-colors ${viewMode === 'grid' ? 'bg-[#3b82f6] text-white' : 'text-[#94a3b8] hover:bg-[#161d2b]'}`} title="Grid View">
                  <Grid3x3 size={16} className="sm:w-[15px] sm:h-[15px]" />
                </button>
                <button onClick={() => setViewMode('list')} className={`p-2.5 sm:p-2 transition-colors ${viewMode === 'list' ? 'bg-[#3b82f6] text-white' : 'text-[#94a3b8] hover:bg-[#161d2b]'}`} title="List View">
                  <List size={16} className="sm:w-[15px] sm:h-[15px]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="shrink-0 lg:w-[280px] w-full"
            >
              <div className="bg-[#0e131d] rounded-2xl border border-[#20293a] p-5 w-full lg:w-[280px] space-y-6 lg:sticky lg:top-32 mb-6 lg:mb-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#f4f7fc]">Filters</h3>
                  <button onClick={() => setSidebarOpen(false)} className="text-[#64748b] hover:text-[#f4f7fc] lg:hidden">
                    <X size={18} />
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b] mb-2">State</label>
                  <select
                    value={filters.state}
                    onChange={(e) => setFilters({ state: e.target.value, city: '' })}
                    className="w-full bg-[#161d2b] border border-[#20293a] text-[#f4f7fc] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3b82f6]"
                  >
                    <option value="">All States</option>
                    {ALL_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b] mb-2">City</label>
                  <div className="bg-[#161d2b] border border-[#20293a] rounded-lg focus-within:border-[#3b82f6]">
                    <CityAutocomplete
                      value={filters.city}
                      onChange={(val) => setFilter('city', val)}
                      citiesList={filters.state ? getCitiesByState(filters.state) : ALL_CITIES}
                      placeholder={filters.state ? `Search cities in ${filters.state}...` : 'Type city name...'}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b] mb-2">Property Type</label>
                  <select
                    value={filters.type}
                    onChange={(e) => setFilter('type', e.target.value)}
                    className="w-full bg-[#161d2b] border border-[#20293a] text-[#f4f7fc] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#3b82f6]"
                  >
                    <option value="">All Types</option>
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t} value={t}>{TYPE_LABELS[t] || t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b] mb-2">Price Range</label>
                  <div className="space-y-2">
                    {PRICE_RANGES.map((r, i) => {
                      const active = filters.minPrice === String(r.min) && filters.maxPrice === String(r.max)
                      return (
                        <button
                          key={i}
                          onClick={() => {
                            if (active) {
                              setFilters({ minPrice: '', maxPrice: '' })
                            } else {
                              setFilters({ minPrice: String(r.min), maxPrice: String(r.max) })
                            }
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[#3b82f6]/15 text-[#60a5fa] border border-[#3b82f6]/40'
                              : 'text-[#94a3b8] hover:bg-[#161d2b] hover:text-[#f4f7fc] border border-[#20293a]'
                          }`}
                        >
                          {r.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {(!filters.type || getPropertyConfig(filters.type).bedrooms) && <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b] mb-2">Bedrooms</label>
                  <div className="flex gap-2">
                    {['1', '2', '3', '4+'].map((b) => {
                      const val = b.replace('+', '')
                      const active = filters.bedrooms === val
                      return (
                        <button
                          key={b}
                          onClick={() => setFilter('bedrooms', active ? '' : val)}
                          className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${
                            active
                              ? 'bg-[#3b82f6] text-white'
                              : 'border border-[#20293a] bg-[#161d2b] text-[#94a3b8] hover:text-[#f4f7fc]'
                          }`}
                        >
                          {b} BHK
                        </button>
                      )
                    })}
                  </div>
                </div>}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className={`grid gap-5 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {Array(9).fill(0).map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}
            </div>
          ) : isError ? (
            <div className="estate-empty" role="status"><h3>We couldn’t load the collection.</h3><p>Please try again in a moment.</p><button onClick={() => refetch()} className="btn-primary">Try again</button></div>
          ) : !data?.properties?.length ? (
            <div className="estate-empty py-20">
              <div className="text-5xl mb-2">🏠</div>
              <h3>No properties found</h3>
              <p>Try adjusting your filters</p>
              <button onClick={clearAll} className="mt-2 btn-primary">Clear Filters</button>
            </div>
          ) : (
            <>
              {isFetching && <p role="status" className="text-sm text-[#94a3b8] mb-3">Updating properties…</p>}
              <div aria-busy={isFetching} className={`grid gap-5 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                {data.properties.map((p, i) => (
                  <React.Fragment key={p._id || p.id}>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i % 6) * 0.05 }}>
                      {viewMode === 'grid' ? <PropertyCard3D property={p} /> : <PropertyListItem property={p} />}
                    </motion.div>
                  </React.Fragment>
                ))}
              </div>

              {data.pagination.pages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {Array.from({ length: data.pagination.pages }, (_, i) => i + 1).map((pg) => (
                    <button key={pg}
                      disabled={isPlaceholderData}
                      onClick={() => setFilter('page', pg)}
                      className={`w-10 h-10 rounded-lg text-sm font-bold transition-colors ${
                        filters.page === pg
                          ? 'bg-[#3b82f6] text-white'
                          : 'bg-[#0e131d] border border-[#20293a] text-[#94a3b8] hover:border-[#3b82f6]/50 hover:text-[#f4f7fc]'
                      }`}>
                      {pg}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterGroup({ title, children }) {
  const [open, setOpen] = useState(true)
  return (
    <div>
      <button onClick={() => setOpen(!open)} className="flex items-center justify-between w-full mb-3">
        <span className="text-sm font-semibold text-[#f4f7fc]">{title}</span>
        <ChevronDown size={14} className={`text-[#64748b] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && children}
    </div>
  )
}
