export const formatPrice = (price) => {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`
  if (price >= 100000)   return `₹${(price / 100000).toFixed(2)} L`
  return `₹${price.toLocaleString('en-IN')}`
}

export const formatArea = (sqft) => {
  if (sqft >= 43560) return `${(sqft / 43560).toFixed(2)} Acres`
  return `${sqft.toLocaleString()} sq.ft`
}

export const PROPERTY_TYPES = [
  'APARTMENT',
  'VILLA',
  'PLOT',
  'PG_HOSTEL',
  'ROW_HOUSE',
  'SHOP_SHOWROOM',
  'WAREHOUSE',
  'HOTEL_RESORT',
  'OFFICE_SPACE',
  'COMMERCIAL_BUILDING',
  'AGRICULTURAL_LAND',
]

export const TYPE_LABELS = {
  OFFICE_SPACE: 'Office Space',
  COMMERCIAL_BUILDING: 'Commercial Building',
  AGRICULTURAL_LAND: 'Agricultural Land',
  APARTMENT:       'Flat / Apartment',
  VILLA:           'Independent House / Villa / Bungalow',
  PLOT:            'Plot',
  COMMERCIAL:      'Commercial',
  PENTHOUSE:       'Penthouse',
  FARMHOUSE:       'Farmhouse',
  PG_HOSTEL:       'PG / Hostel',
  ROW_HOUSE:       'Row House',
  INDUSTRIAL_LAND: 'Industrial Land',
  SHOP_SHOWROOM:   'Shop / Showroom',
  WAREHOUSE:       'Warehouse / Godown',
  HOTEL_RESORT:    'Hotel / Resort',
  BUNGALOW:        'Independent House / Villa / Bungalow',
}

export const TYPE_COLORS = {
  OFFICE_SPACE: 'bg-[#080a0f]/80 text-sky-300 border border-sky-400/30',
  COMMERCIAL_BUILDING: 'bg-[#080a0f]/80 text-amber-300 border border-amber-400/30',
  AGRICULTURAL_LAND: 'bg-[#080a0f]/80 text-emerald-300 border border-emerald-400/30',
  APARTMENT:       'bg-[#080a0f]/80 text-blue-300 border border-blue-400/30',
  VILLA:           'bg-[#080a0f]/80 text-purple-300 border border-purple-400/30',
  PLOT:            'bg-[#080a0f]/80 text-emerald-300 border border-emerald-400/30',
  COMMERCIAL:      'bg-[#080a0f]/80 text-yellow-300 border border-yellow-400/30',
  PENTHOUSE:       'bg-[#080a0f]/80 text-pink-300 border border-pink-400/30',
  FARMHOUSE:       'bg-[#080a0f]/80 text-teal-300 border border-teal-400/30',
  PG_HOSTEL:       'bg-[#080a0f]/80 text-orange-300 border border-orange-400/30',
  ROW_HOUSE:       'bg-[#080a0f]/80 text-indigo-300 border border-indigo-400/30',
  INDUSTRIAL_LAND: 'bg-[#080a0f]/80 text-slate-300 border border-slate-400/30',
  SHOP_SHOWROOM:   'bg-[#080a0f]/80 text-rose-300 border border-rose-400/30',
  WAREHOUSE:       'bg-[#080a0f]/80 text-stone-300 border border-stone-400/30',
  HOTEL_RESORT:    'bg-[#080a0f]/80 text-rose-300 border border-rose-400/30',
  BUNGALOW:        'bg-[#080a0f]/80 text-lime-300 border border-lime-400/30',
}

export const STATUS_COLORS = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  SOLD:   'bg-rose-500/15 text-rose-400 border border-rose-500/30',
}

// Backward compat — full lists now come from indiaData
export { ALL_CITIES as CITIES, ALL_STATES as STATES } from './indiaData'

export const slugify = (str) => str.toLowerCase().replace(/\s+/g, '-')

export const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
