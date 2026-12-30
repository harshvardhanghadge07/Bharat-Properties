import { useEffect } from 'react'

// Sets/updates a <meta> tag identified by [attr="key"], creating it if needed.
const setMeta = (attr, key, content) => {
  if (!content) return
  let el = document.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

const setCanonical = (href) => {
  if (!href) return
  let el = document.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/**
 * Lightweight, dependency-free per-page SEO: sets document.title,
 * description/OG/Twitter meta tags, canonical URL, and optional JSON-LD
 * structured data on mount.
 */
export default function useSEO({ title, description, image, url, jsonLd }) {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    const prevTitle = document.title
    if (title) document.title = title

    if (title) {
      setMeta('property', 'og:title', title)
      setMeta('name', 'twitter:title', title)
    }
    if (description) {
      setMeta('name', 'description', description)
      setMeta('property', 'og:description', description)
      setMeta('name', 'twitter:description', description)
    }
    if (image) {
      setMeta('property', 'og:image', image)
      setMeta('name', 'twitter:image', image)
    }
    if (url) {
      setMeta('property', 'og:url', url)
      setCanonical(url)
    }

    let ldScript = null
    if (jsonLdString) {
      ldScript = document.createElement('script')
      ldScript.type = 'application/ld+json'
      ldScript.setAttribute('data-bp-jsonld', 'true')
      ldScript.textContent = jsonLdString
      document.head.appendChild(ldScript)
    }

    return () => {
      document.title = prevTitle
      if (ldScript && ldScript.parentNode) {
        ldScript.parentNode.removeChild(ldScript)
      }
    }
  }, [title, description, image, url, jsonLdString])
}
