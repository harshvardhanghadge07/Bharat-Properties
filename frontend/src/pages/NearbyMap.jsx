import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  useMap,
  useMapEvents,
  ZoomControl,
} from 'react-leaflet'
import L from 'leaflet'
import {
  LocateFixed,
  MapPin,
  Search,
  X,
  Loader2,
  ArrowUpRight,
  BedDouble,
  Bath,
  Maximize2,
  Layers,
  AlertCircle,
} from 'lucide-react'
import { propertyApi } from '../services/api'
import { formatArea, formatPrice, TYPE_LABELS } from '../utils/helpers'
import { getPropertyConfig } from '../utils/propertyFields'
import useSEO from '../hooks/useSEO'

const DEFAULT_RADIUS_KM = 5
const RADIUS_OPTIONS = [2, 5, 10, 25, 0] // 0 = All India

// Haversine distance in kilometers
function distanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const createUserIcon = () =>
  L.divIcon({
    className: 'bp-user-location-marker',
    html: `
      <div style="position:relative;width:22px;height:22px;transform:translate(-11px,-11px);">
        <span style="position:absolute;inset:-6px;border-radius:9999px;background:rgba(59,130,246,0.28);animation:pulse 2s infinite;"></span>
        <span style="position:absolute;inset:0;border-radius:9999px;background:#3b82f6;border:3px solid #ffffff;box-shadow:0 2px 10px rgba(0,0,0,0.6);"></span>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })

const createPropertyPriceIcon = (priceText, isSelected) =>
  L.divIcon({
    className: 'bp-price-pin',
    html: `
      <div style="
        transform:translate(-50%, -100%);
        display:inline-flex;
        align-items:center;
        gap:5px;
        padding:4px 9px;
        border-radius:9999px;
        font-family:'Plus Jakarta Sans',sans-serif;
        font-size:11px;
        font-weight:800;
        white-space:nowrap;
        cursor:pointer;
        border:1px solid ${isSelected ? '#ffffff' : 'rgba(59,130,246,0.7)'};
        background:${isSelected ? '#3b82f6' : '#0e131d'};
        color:${isSelected ? '#ffffff' : '#f4f7fc'};
        box-shadow:0 4px 14px rgba(0,0,0,0.65);
      ">
        <span style="width:7px;height:7px;border-radius:9999px;background:${isSelected ? '#ffffff' : '#3b82f6'};flex-shrink:0;"></span>
        <span>${priceText}</span>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })

function MapController({ center, zoom, radiusKm }) {
  const map = useMap()
  useEffect(() => {
    map.invalidateSize()
    const t = setTimeout(() => map.invalidateSize(), 200)
    return () => clearTimeout(t)
  }, [map])

  useEffect(() => {
    if (!center) return
    if (radiusKm === 0) {
      map.flyTo([21.1458, 79.0882], 5, { duration: 0.8 })
      return
    }
    const targetZoom =
      radiusKm <= 2 ? 14 : radiusKm <= 5 ? 13 : radiusKm <= 10 ? 12 : 11
    map.flyTo([center.lat, center.lng], zoom || targetZoom, { duration: 0.8 })
  }, [center?.lat, center?.lng, radiusKm, zoom, map])

  return null
}

function MapTapHandler({ onPickCenter, onClearSelected }) {
  useMapEvents({
    click(e) {
      onClearSelected()
      if (!e.latlng) return
      onPickCenter({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6)),
        label: 'Pinned area',
      })
    },
  })
  return null
}

export default function NearbyMap() {
  useSEO({
    title: 'Nearby Properties Map (5 km) | Bharat Properties',
    description: 'Explore properties on the map within a 5 km radius of your current location across India.',
    url: `${window.location.origin}/map`,
  })

  const [userCenter, setUserCenter] = useState(null)
  const [radiusKm, setRadiusKm] = useState(DEFAULT_RADIUS_KM)
  const [locating, setLocating] = useState(true)
  const [locationError, setLocationError] = useState('')
  const [selectedProperty, setSelectedProperty] = useState(null)
  const [mapTheme, setMapTheme] = useState('dark') // 'dark' | 'satellite'

  const [searchQuery, setSearchQuery] = useState('')
  const [searchingArea, setSearchingArea] = useState(false)
  const [areaResults, setAreaResults] = useState([])
  const searchWrapRef = useRef(null)

  const { data, isLoading } = useQuery({
    queryKey: ['map-properties'],
    queryFn: ({ signal }) => propertyApi.getAll({ status: 'ACTIVE', limit: 200 }, { signal }),
  })

  const locateUser = () => {
    if (!navigator.geolocation) {
      setLocating(false)
      setLocationError('Location is not supported by your browser. Search a city or tap on the map to set your 5 km area.')
      return
    }
    setLocating(true)
    setLocationError('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setUserCenter({
          lat: Number(coords.latitude.toFixed(6)),
          lng: Number(coords.longitude.toFixed(6)),
          label: 'Your location',
        })
        setLocating(false)
      },
      () => {
        setLocating(false)
        setLocationError('Location access denied. Search a city or tap anywhere on the map to view properties within 5 km.')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    )
  }

  useEffect(() => {
    locateUser()
  }, [])

  useEffect(() => {
    function handleOutside(e) {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setAreaResults([])
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const searchLocation = async (e) => {
    e?.preventDefault()
    if (!searchQuery.trim()) return
    setSearchingArea(true)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=in&limit=5`,
        { headers: { 'Accept-Language': 'en' } }
      )
      const json = await res.json()
      setAreaResults(Array.isArray(json) ? json : [])
    } catch {
      setAreaResults([])
    } finally {
      setSearchingArea(false)
    }
  }

  const allPinnedProperties = useMemo(() => {
    return (data?.properties || []).filter(
      (p) =>
        p &&
        p.lat != null &&
        p.lng != null &&
        Number.isFinite(Number(p.lat)) &&
        Number.isFinite(Number(p.lng))
    )
  }, [data])

  const nearbyProperties = useMemo(() => {
    return allPinnedProperties
      .map((p) => {
        const pLat = Number(p.lat)
        const pLng = Number(p.lng)
        const dist = userCenter ? distanceKm(userCenter.lat, userCenter.lng, pLat, pLng) : null
        return { ...p, _lat: pLat, _lng: pLng, _distanceKm: dist }
      })
      .filter((p) => {
        if (!userCenter || radiusKm === 0) return true
        return p._distanceKm <= radiusKm
      })
      .sort((a, b) => (a._distanceKm ?? 0) - (b._distanceKm ?? 0))
  }, [allPinnedProperties, userCenter, radiusKm])

  // Clear selection if filtered out
  useEffect(() => {
    if (selectedProperty && !nearbyProperties.some((p) => p.id === selectedProperty.id)) {
      setSelectedProperty(null)
    }
  }, [nearbyProperties, selectedProperty])

  const userIcon = useMemo(() => createUserIcon(), [])
  const fallbackCenter = { lat: 20.5937, lng: 78.9629 }
  const initialCenter = userCenter || fallbackCenter

  return (
    <div className="pt-16 pb-20 h-screen flex flex-col bg-[#05070b] overflow-hidden">
      {/* Map Viewport */}
      <div className="relative flex-1 w-full">
        <MapContainer
          center={[initialCenter.lat, initialCenter.lng]}
          zoom={userCenter ? 13 : 5}
          scrollWheelZoom={true}
          zoomControl={false}
          className="w-full h-full bg-[#05070b]"
        >
          <ZoomControl position="bottomright" />
          <TileLayer
            key={mapTheme}
            attribution={
              mapTheme === 'dark'
                ? '&copy; OpenStreetMap &copy; CARTO'
                : '&copy; Esri &copy; OpenStreetMap'
            }
            url={
              mapTheme === 'satellite'
                ? 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}'
                : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
            }
            maxZoom={19}
          />

          <MapController
            center={userCenter}
            zoom={!userCenter ? 5 : undefined}
            radiusKm={radiusKm}
          />
          <MapTapHandler
            onPickCenter={(pt) => {
              setLocationError('')
              setUserCenter(pt)
            }}
            onClearSelected={() => setSelectedProperty(null)}
          />

          {/* 5 km Radius Circle + User Center Marker */}
          {userCenter && radiusKm > 0 && (
            <Circle
              center={[userCenter.lat, userCenter.lng]}
              radius={radiusKm * 1000}
              pathOptions={{
                color: '#3b82f6',
                weight: 2,
                opacity: 0.85,
                fillColor: '#3b82f6',
                fillOpacity: 0.12,
              }}
            />
          )}
          {userCenter && (
            <Marker position={[userCenter.lat, userCenter.lng]} icon={userIcon} />
          )}

          {/* Property Pins */}
          {nearbyProperties.map((property) => (
            <Marker
              key={property.id}
              position={[property._lat, property._lng]}
              icon={createPropertyPriceIcon(
                formatPrice(property.price),
                selectedProperty?.id === property.id
              )}
              eventHandlers={{
                click: () => setSelectedProperty(property),
              }}
            />
          ))}
        </MapContainer>

        {/* ─── Top Floating Controls Overlay (matching video 00:26–00:34) ─── */}
        <div className="absolute top-3 left-3 right-3 z-[1000] pointer-events-none flex flex-col gap-2 max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Count Pill */}
            <div className="pointer-events-auto inline-flex items-center gap-2 bg-[#0e131d]/95 backdrop-blur-md border border-[#20293a] rounded-full px-3.5 py-2 shadow-xl shadow-black/60">
              <span className="w-2 h-2 rounded-full bg-[#3b82f6] animate-pulse" />
              <span className="text-xs font-bold text-[#f4f7fc]">
                {isLoading
                  ? 'Loading properties…'
                  : radiusKm === 0
                  ? `${nearbyProperties.length} properties across India`
                  : `${nearbyProperties.length} ${nearbyProperties.length === 1 ? 'property' : 'properties'} within ${radiusKm} km`}
              </span>
            </div>

            {/* Right quick actions: Locate + Satellite/Dark toggle */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={locateUser}
                disabled={locating}
                className="inline-flex items-center gap-1.5 bg-[#0e131d]/95 backdrop-blur-md border border-[#20293a] hover:border-[#3b82f6] text-[#f4f7fc] text-xs font-bold px-3 py-2 rounded-full shadow-xl shadow-black/60 transition-colors"
                title="Center on my current location"
              >
                <LocateFixed size={14} className={locating ? 'animate-spin text-[#60a5fa]' : 'text-[#60a5fa]'} />
                <span className="hidden sm:inline">{locating ? 'Locating…' : 'My Location'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMapTheme((t) => (t === 'dark' ? 'satellite' : 'dark'))}
                className="inline-flex items-center gap-1.5 bg-[#0e131d]/95 backdrop-blur-md border border-[#20293a] hover:border-[#3b82f6] text-[#f4f7fc] text-xs font-bold px-3 py-2 rounded-full shadow-xl shadow-black/60 transition-colors"
                title="Toggle map style"
              >
                <Layers size={14} className="text-[#60a5fa]" />
                <span>{mapTheme === 'dark' ? 'Satellite' : 'Dark'}</span>
              </button>
            </div>
          </div>

          {/* Search City / Area + Radius Chips */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div ref={searchWrapRef} className="pointer-events-auto relative flex-1 max-w-xs">
              <form
                onSubmit={searchLocation}
                className="flex items-center bg-[#0e131d]/95 backdrop-blur-md border border-[#20293a] focus-within:border-[#3b82f6] rounded-full px-3 py-1.5 shadow-xl shadow-black/60"
              >
                <Search size={14} className="text-[#64748b] mr-2 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Move pin to city or area..."
                  className="w-full bg-transparent text-xs text-[#f4f7fc] placeholder:text-[#64748b] focus:outline-none"
                />
                {searchingArea && <Loader2 size={13} className="animate-spin text-[#3b82f6] ml-1.5 shrink-0" />}
                {searchQuery && !searchingArea && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      setAreaResults([])
                    }}
                    className="text-[#64748b] hover:text-[#f4f7fc] ml-1"
                  >
                    <X size={13} />
                  </button>
                )}
              </form>

              {areaResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#0e131d] border border-[#20293a] rounded-2xl shadow-2xl overflow-hidden max-h-52 overflow-y-auto z-[1002]">
                  {areaResults.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setLocationError('')
                        setUserCenter({
                          lat: Number(parseFloat(item.lat).toFixed(6)),
                          lng: Number(parseFloat(item.lon).toFixed(6)),
                          label: item.display_name.split(',')[0],
                        })
                        setSearchQuery(item.display_name.split(',')[0])
                        setAreaResults([])
                      }}
                      className="w-full text-left px-3 py-2.5 text-xs text-[#f4f7fc] hover:bg-[#161d2b] border-b border-[#20293a] last:border-0 flex items-start gap-2"
                    >
                      <MapPin size={13} className="text-[#60a5fa] shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{item.display_name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Radius Selector Pills */}
            <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {RADIUS_OPTIONS.map((km) => {
                const active = radiusKm === km
                return (
                  <button
                    key={km}
                    type="button"
                    onClick={() => setRadiusKm(km)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap border shadow-md transition-colors ${
                      active
                        ? 'bg-[#3b82f6] text-white border-[#3b82f6]'
                        : 'bg-[#0e131d]/95 text-[#94a3b8] border-[#20293a] hover:text-[#f4f7fc]'
                    }`}
                  >
                    {km === 0 ? 'All India' : `${km} km`}
                  </button>
                )
              })}
            </div>
          </div>

          {locationError && (
            <div className="pointer-events-auto bg-[#0e131d]/95 border border-[#3b82f6]/40 text-[#94a3b8] text-xs rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 max-w-md shadow-xl">
              <span className="flex items-center gap-2">
                <AlertCircle size={14} className="text-[#60a5fa] shrink-0" />
                {locationError}
              </span>
              <button
                type="button"
                onClick={locateUser}
                className="text-[#60a5fa] font-bold whitespace-nowrap hover:underline"
              >
                Retry
              </button>
            </div>
          )}
        </div>

        {/* ─── Selected Property Bottom Preview Card ─── */}
        {selectedProperty && (
          <div className="absolute bottom-4 left-3 right-3 sm:left-auto sm:right-4 sm:w-[360px] z-[1000]">
            <div className="bg-[#0e131d]/95 backdrop-blur-xl border border-[#20293a] rounded-2xl p-3.5 shadow-2xl shadow-black/80">
              <div className="flex gap-3">
                <img
                  src={selectedProperty.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=300'}
                  alt={selectedProperty.title}
                  className="w-24 h-24 rounded-xl object-cover bg-[#161d2b] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#60a5fa]">
                      {TYPE_LABELS[selectedProperty.type] || selectedProperty.type}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedProperty(null)}
                      aria-label="Close property preview"
                      className="text-[#64748b] hover:text-[#f4f7fc] p-0.5"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#f4f7fc] truncate mt-0.5">
                    {selectedProperty.title}
                  </h3>
                  <p className="text-base font-extrabold text-[#60a5fa] mt-0.5">
                    {formatPrice(selectedProperty.price)}
                  </p>
                  <p className="text-[11px] text-[#94a3b8] truncate flex items-center gap-1 mt-0.5">
                    <MapPin size={11} className="shrink-0 text-[#64748b]" />
                    {selectedProperty.location || selectedProperty.city}
                    {selectedProperty._distanceKm != null && (
                      <span className="text-[#60a5fa] font-semibold ml-1 shrink-0">
                        · {selectedProperty._distanceKm.toFixed(1)} km away
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 mt-3 pt-2.5 border-t border-[#20293a]">
                <div className="flex items-center gap-3 text-[11px] text-[#94a3b8] font-medium">
                  {getPropertyConfig(selectedProperty.type).bedrooms && selectedProperty.bedrooms > 0 && (
                    <span className="flex items-center gap-1">
                      <BedDouble size={12} /> {selectedProperty.bedrooms}
                    </span>
                  )}
                  {getPropertyConfig(selectedProperty.type).bathrooms && selectedProperty.bathrooms > 0 && (
                    <span className="flex items-center gap-1">
                      <Bath size={12} /> {selectedProperty.bathrooms}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Maximize2 size={11} /> {formatArea(selectedProperty.areaSqft)}
                  </span>
                </div>

                <Link
                  to={`/properties/${selectedProperty.id}`}
                  className="inline-flex items-center gap-1 bg-[#3b82f6] hover:bg-[#2563eb] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors shrink-0"
                >
                  View <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
