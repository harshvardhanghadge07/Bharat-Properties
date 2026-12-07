import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown, User, LogOut, Building2, LayoutDashboard, Heart, Shield, Bell } from 'lucide-react'
import { useAuthStore } from '../../store/useAuthStore'
import { getInitials } from '../../utils/helpers'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Explore', href: '/properties' },
  { label: 'Support', href: '/support' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenu, setUserMenu]     = useState(false)
  const { user, isAuthenticated, logout } = useAuthStore()
  const location = useLocation()
  const navigate  = useNavigate()
  useEffect(() => {
    setMobileOpen(false)
    setUserMenu(false)
  }, [location])

  const handleLogout = () => { logout(); setUserMenu(false); navigate('/') }

  return (
    <header className="estate-navbar fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Left: Brand + Country Pill (matching video 00:06) */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-[#3b82f6] flex items-center justify-center shadow-lg shadow-blue-500/25">
                <Building2 size={17} className="text-white" />
              </div>
              <div>
                <span className="font-extrabold uppercase tracking-[0.14em] text-sm leading-none text-[#f4f7fc]">BHARAT</span>
                <span className="block text-[8px] font-bold text-[#64748b] tracking-[0.24em] uppercase leading-none mt-0.5">Properties</span>
              </div>
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0e131d] border border-[#20293a] text-[11px] font-semibold text-[#f4f7fc]">
              <span role="img" aria-label="India">🇮🇳</span> India
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <Link
                key={l.label}
                to={l.href}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  location.pathname === l.href
                    ? 'text-[#f4f7fc] bg-[#161d2b]'
                    : 'text-[#94a3b8] hover:text-[#f4f7fc]'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live status pill matching video top-right */}
            <Link
              to="/properties"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3b82f6]/15 border border-[#3b82f6]/35 text-[11px] font-bold text-[#60a5fa]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] animate-pulse" />
              Live
            </Link>

            <div className="hidden md:flex items-center gap-2.5">
              {isAuthenticated ? (
                <div className="flex items-center gap-2.5">
                  <Link to="/post-property" className="btn-primary text-xs py-2 px-3.5">List Property</Link>
                  <div className="relative">
                    <button
                      onClick={() => setUserMenu(!userMenu)}
                      aria-expanded={userMenu}
                      aria-label="Account menu"
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-full border border-[#20293a] bg-[#0e131d] hover:bg-[#161d2b] transition-all"
                    >
                      <div className="w-7 h-7 bg-[#3b82f6] rounded-full flex items-center justify-center text-white text-xs font-extrabold">
                        {getInitials(user?.name)}
                      </div>
                      <span className="text-xs font-semibold text-[#f4f7fc]">{user?.name?.split(' ')[0]}</span>
                      <ChevronDown size={13} className="text-[#94a3b8]" />
                    </button>
                    <AnimatePresence>
                      {userMenu && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.95 }}
                          className="absolute right-0 mt-2 w-52 bg-[#0e131d] rounded-2xl shadow-2xl shadow-black/70 border border-[#20293a] py-2 z-50"
                        >
                          {user?.role === 'ADMIN' && (
                            <Link to="/admin" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b]">
                              <LayoutDashboard size={15} /> Admin Dashboard
                            </Link>
                          )}
                          <Link to="/profile" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b]">
                            <User size={15} /> My Profile
                          </Link>
                          <Link to="/my-listings" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b]">
                            <Building2 size={15} /> My Properties
                          </Link>
                          <Link to="/favorites" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b]">
                            <Heart size={15} /> Saved Properties
                          </Link>
                          <Link to="/terms" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b]">
                            <Shield size={15} /> Legal & Policies
                          </Link>
                          <hr className="my-1 border-[#20293a]" />
                          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10">
                            <LogOut size={15} /> Sign out
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <>
                  <Link to="/login" className="estate-signin">Sign in</Link>
                  <Link to="/post-property" className="btn-primary text-xs py-2 px-3.5">List Property</Link>
                </>
              )}
            </div>

            {/* Mobile quick Profile icon + hamburger (matching video top-right icons) */}
            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              aria-label="Profile"
              className="md:hidden w-9 h-9 rounded-full bg-[#0e131d] border border-[#20293a] flex items-center justify-center text-[#f4f7fc]"
            >
              <User size={17} />
            </Link>
            <button
              className="md:hidden p-2 text-[#f4f7fc]"
              aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-[#0a0e17] border-t border-[#20293a] overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {isAuthenticated && (
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 p-3 mb-3 bg-[#0e131d] hover:bg-[#161d2b] rounded-xl border border-[#20293a] transition-colors"
                >
                  <div className="w-10 h-10 bg-[#3b82f6] rounded-full flex items-center justify-center text-white text-sm font-extrabold shrink-0">
                    {getInitials(user?.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#f4f7fc] truncate">{user?.name || 'User Profile'}</p>
                    <p className="text-xs text-[#94a3b8] truncate">{user?.email || 'View account details'}</p>
                  </div>
                  <span className="text-xs text-[#60a5fa] font-bold bg-[#161d2b] px-2.5 py-1 rounded-md border border-[#20293a] shrink-0">
                    Profile
                  </span>
                </Link>
              )}

              {navLinks.map((l) => (
                <Link key={l.label} to={l.href} onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b] font-semibold">
                  {l.label}
                </Link>
              ))}
              <hr className="my-2 border-[#20293a]" />
              {isAuthenticated ? (
                <>
                  <Link to="/post-property" onClick={() => setMobileOpen(false)} className="btn-primary w-full justify-center mt-2 mb-3">
                    <Building2 size={16} /> List a Property
                  </Link>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b] font-medium">
                    <User size={18} className="text-[#60a5fa]" /> My Profile
                  </Link>
                  <Link to="/my-listings" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b] font-medium">
                    <Building2 size={18} className="text-[#64748b]" /> My Properties
                  </Link>
                  <Link to="/favorites" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b] font-medium">
                    <Heart size={18} className="text-[#64748b]" /> Saved Properties
                  </Link>
                  <Link to="/terms" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b] font-medium">
                    <Shield size={18} className="text-[#64748b]" /> Legal & Policies
                  </Link>
                  {user?.role === 'ADMIN' && (
                    <Link to="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b] font-medium">
                      <LayoutDashboard size={18} className="text-[#64748b]" /> Admin Dashboard
                    </Link>
                  )}
                  <hr className="my-2 border-[#20293a]" />
                  <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-rose-400 font-medium hover:bg-rose-500/10 rounded-lg text-left">
                    <LogOut size={18} /> Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-[#94a3b8] hover:text-[#f4f7fc] font-medium hover:bg-[#161d2b] rounded-lg">
                    <User size={18} className="text-[#64748b]" /> Sign in
                  </Link>
                  <Link to="/post-property" onClick={() => setMobileOpen(false)} className="btn-primary w-full justify-center mt-2">
                    <Building2 size={16} /> List a Property
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
