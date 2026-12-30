import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, SlidersHorizontal, ArrowRight } from 'lucide-react'
import { PROPERTY_TYPES, TYPE_LABELS } from '../../utils/helpers'
import { trackEvent } from '../../utils/analytics'

export default function HeroSection() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const navigate = useNavigate()

  const handleSearch = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('search', query.trim())
    if (type) params.set('type', type)
    params.set('status', 'ACTIVE')
    trackEvent('search', { query: query.trim(), city: query.trim() })
    navigate(`/properties?${params.toString()}`)
  }

  return (
    <section className="estate-container pt-6 pb-5" aria-labelledby="hero-heading">
      <div className="max-w-3xl">
        <p className="estate-eyebrow mb-2">Verified real estate · Across India</p>
        <h1
          id="hero-heading"
          className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.1] text-[#f4f7fc]"
        >
          Verified properties,
          <br />
          <span className="text-[#60a5fa]">direct from owners.</span>
        </h1>

        <form onSubmit={handleSearch} className="mt-5">
          <div className="flex items-center gap-2 bg-[#0e131d] border border-[#20293a] focus-within:border-[#3b82f6] rounded-2xl p-1.5 shadow-xl shadow-black/40 transition-colors">
            <div className="flex items-center gap-2.5 flex-1 min-w-0 pl-3">
              <Search size={18} className="text-[#64748b] shrink-0" aria-hidden="true" />
              <input
                aria-label="Search properties"
                placeholder="Search area, city, or building..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-[#f4f7fc] placeholder:text-[#64748b] py-2.5 focus:outline-none"
              />
            </div>

            <select
              aria-label="Property type"
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="hidden sm:block w-36 bg-[#161d2b] border border-[#20293a] rounded-xl px-3 py-2.5 text-xs font-semibold text-[#f4f7fc] focus:outline-none focus:border-[#3b82f6]"
            >
              <option value="">All types</option>
              {PROPERTY_TYPES.map((value) => (
                <option key={value} value={value}>{TYPE_LABELS[value]}</option>
              ))}
            </select>

            <button
              type="submit"
              aria-label="Search properties"
              className="bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <span className="hidden sm:inline">Search</span>
              <ArrowRight size={16} />
            </button>

            <Link
              to="/properties"
              aria-label="Open all filters"
              title="All filters"
              className="w-10 h-10 rounded-xl bg-[#161d2b] border border-[#20293a] hover:border-[#3b82f6]/50 flex items-center justify-center text-[#94a3b8] hover:text-[#f4f7fc] transition-colors shrink-0"
            >
              <SlidersHorizontal size={16} />
            </Link>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="text-[11px] font-semibold text-[#64748b] mr-1">Popular:</span>
          {['Mumbai', 'Delhi', 'Bengaluru', 'Pune', 'Hyderabad'].map((city) => (
            <Link
              key={city}
              to={`/properties/city/${city.toLowerCase()}`}
              className="text-xs font-semibold px-3 py-1 rounded-full bg-[#0e131d] border border-[#20293a] text-[#94a3b8] hover:text-[#f4f7fc] hover:border-[#3b82f6]/50 transition-colors"
            >
              {city}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
