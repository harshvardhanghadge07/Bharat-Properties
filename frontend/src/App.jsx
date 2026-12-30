import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { trackEvent } from './utils/analytics'
import { useAuthStore } from './store/useAuthStore'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Home from './pages/Home'
import Entry3DPortal from './components/3d/Entry3DPortal'
import ProtectedRoute from './components/ui/ProtectedRoute'
import ScrollToTop from './components/ui/ScrollToTop'
import CookieConsent from './components/ui/CookieConsent'
import AIChatbot from './components/ui/AIChatbot'

const loadProperties = () => import('./pages/Properties')
const loadCityProperties = () => import('./pages/CityProperties')
const loadNearbyMap = () => import('./pages/NearbyMap')
const loadPropertyDetail = () => import('./pages/PropertyDetail')

const Properties = lazy(loadProperties)
const CityProperties = lazy(loadCityProperties)
const NearbyMap = lazy(loadNearbyMap)
const PropertyDetail = lazy(loadPropertyDetail)
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Support = lazy(() => import('./pages/Support'))
const Terms = lazy(() => import('./pages/Terms'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Refund = lazy(() => import('./pages/Refund'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'))
const PostProperty = lazy(() => import('./pages/PostProperty'))
const MyListings = lazy(() => import('./pages/MyListings'))
const Favorites = lazy(() => import('./pages/Favorites'))
const Profile = lazy(() => import('./pages/Profile'))
const AdminDashboard = lazy(() => import('./pages/Admin/Dashboard'))
const AdminListings = lazy(() => import('./pages/Admin/ManageListings'))
const AdminInquiries = lazy(() => import('./pages/Admin/Inquiries'))
const AdminAnalytics = lazy(() => import('./pages/Admin/Analytics'))
const NotFound = lazy(() => import('./pages/NotFound'))

function RouteFallback() {
  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#05070b] flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-[#20293a] border-t-[#3b82f6] animate-spin" />
    </div>
  )
}

function PageViewTracker() {
  const location = useLocation()
  useEffect(() => {
    trackEvent('page_view', { path: location.pathname })
  }, [location.pathname])
  return null
}

export default function App() {
  const fetchMe = useAuthStore((s) => s.fetchMe)
  const [showIntro, setShowIntro] = useState(
    () => typeof window !== 'undefined' && window.location.pathname === '/'
  )

  // Rehydrate the user session on every page load so isAuthenticated
  // and the user object are always up-to-date from the server.
  useEffect(() => {
    if (localStorage.getItem('bp_token')) fetchMe()
  }, [])

  // Prefetch the most-visited route chunks in the background once the main page is idle
  useEffect(() => {
    const prefetch = () => {
      loadNearbyMap()
      loadProperties()
      loadPropertyDetail()
    }
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prefetch, { timeout: 2500 })
      return () => window.cancelIdleCallback?.(id)
    }
    const timer = setTimeout(prefetch, 1200)
    return () => clearTimeout(timer)
  }, [])

  return (
    <BrowserRouter>
      {showIntro && <Entry3DPortal onComplete={() => setShowIntro(false)} />}
      <PageViewTracker />
      <ScrollToTop />
      <Navbar />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/properties/city/:citySlug" element={<CityProperties />} />
          <Route path="/map" element={<NearbyMap />} />
          <Route path="/properties/:id" element={<PropertyDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/support" element={<Support />} />
          <Route path="/help" element={<Support />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/refund" element={<Refund />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/pricing" element={<Navigate to="/post-property" replace />} />
          <Route path="/post-property" element={<PostProperty />} />
          <Route path="/edit-property/:id" element={<PostProperty />} />
          <Route path="/my-listings" element={<MyListings />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/listings" element={<ProtectedRoute adminOnly><AdminListings /></ProtectedRoute>} />
          <Route path="/admin/inquiries" element={<ProtectedRoute adminOnly><AdminInquiries /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute adminOnly><AdminAnalytics /></ProtectedRoute>} />
          <Route path="/admin/subscriptions" element={<Navigate to="/admin" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
      <CookieConsent />
      <AIChatbot />
    </BrowserRouter>
  )
}
