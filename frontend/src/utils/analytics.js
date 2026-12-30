const CONSENT_KEY = 'bp_cookie_consent'
const VISITOR_KEY = 'bp_anon_vid'
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

export function hasAnalyticsConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY) === 'accepted'
  } catch {
    return false
  }
}

function getOrCreateVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY)
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
      localStorage.setItem(VISITOR_KEY, id)
    }
    return id
  } catch {
    return null
  }
}

// Fire-and-forget privacy-respecting event tracking (strictly gated on cookie consent)
export function trackEvent(type, payload = {}) {
  if (!hasAnalyticsConsent()) return
  const visitorId = getOrCreateVisitorId()
  const body = JSON.stringify({
    type,
    visitorId,
    path: typeof window !== 'undefined' ? window.location.pathname : '',
    ...payload,
  })

  try {
    const url = `${API_BASE}/analytics/event`
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' })
      navigator.sendBeacon(url, blob)
      return
    }
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {})
  } catch {
    // never interrupt UX for analytics
  }
}
