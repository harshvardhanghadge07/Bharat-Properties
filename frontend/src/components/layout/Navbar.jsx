import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown, User, LogOut, Building2, LayoutDashboard, Heart, Shield } from 'lucide-react'
import { useAuthStore } from '../../store/useAuthStore'
import { getInitials } from '../../utils/helpers'

const navLinks = [
  { label: 'Home', href: '/' },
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

  const txt = 'text-[#96a1b4]'

  const handleLogout = () => { logout(); setUserMenu(false); navigate('/') }

  return (
    <header className="estate-navbar fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-[#f59e0b] flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Building2 size={19} className="text-[#080a0f]" />
            </div>
            <div>
              <span className="font-extrabold uppercase tracking-[0.14em] text-sm leading-none text-[#f3f5f8]">BHARAT</span>
              <span className="block text-[9px] font-bold text-[#657086] tracking-[0.26em] uppercase leading-none mt-1">Properties · India</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <Link
                key={l.label}
                to={l.href}
                className={`px-4 py-2 rounded-lg text-sm font-semibold hover:text-[#f3f5f8] transition-colors ${txt}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link to="/post-property" className="btn-primary text-sm py-2 px-4">Post Property</Link>
                <div className="relative">
                <button
                  onClick={() => setUserMenu(!userMenu)}
                  aria-expanded={userMenu}
                  aria-label="Account menu"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#222939] bg-[#10141d] hover:bg-[#181e2b] transition-all"
                >
                  <div className="w-7 h-7 bg-[#f59e0b] rounded-md flex items-center justify-center text-[#080a0f] text-xs font-extrabold">
                    {getInitials(user?.name)}
                  </div>
                  <span className="text-sm font-semibold text-[#f3f5f8]">{user?.name?.split(' ')[0]}</span>
                  <ChevronDown size={14} className="text-[#96a1b4]" />
                </button>
                <AnimatePresence>
                  {userMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-52 bg-[#10141d] rounded-xl shadow-2xl shadow-black/60 border border-[#222939] py-2 z-50"
                    >
                      {user?.role === 'ADMIN' && (
                        <Link to="/admin" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b]">
                          <LayoutDashboard size={15} /> Admin Dashboard
                        </Link>
                      )}
                      <Link to="/profile" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b]">
                        <User size={15} /> My Profile
                      </Link>
                      <Link to="/my-listings" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b]">
                        <Building2 size={15} /> My Listings
                      </Link>
                      <Link to="/favorites" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b]">
                        <Heart size={15} /> My Favorites
                      </Link>
                      <Link to="/terms" onClick={() => setUserMenu(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b]">
                        <Shield size={15} /> Legal & Policies
                      </Link>
                      <hr className="my-1 border-[#222939]" />
                      <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10">
                        <LogOut size={15} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
                </div>
              </div>
            ) : (
              <>
                <Link to="/login" className="estate-signin">Sign in</Link>
                <Link to="/post-property" className="btn-primary text-sm py-2 px-4">Post Property</Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2 text-[#f3f5f8]" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-[#0c1018] border-t border-[#222939] overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {isAuthenticated && (
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 p-3 mb-3 bg-[#10141d] hover:bg-[#181e2b] rounded-xl border border-[#222939] transition-colors"
                >
                  <div className="w-10 h-10 bg-[#f59e0b] rounded-lg flex items-center justify-center text-[#080a0f] text-sm font-extrabold shrink-0">
                    {getInitials(user?.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[#f3f5f8] truncate">{user?.name || 'User Profile'}</p>
                    <p className="text-xs text-[#96a1b4] truncate">{user?.email || 'View account details'}</p>
                  </div>
                  <span className="text-xs text-[#f59e0b] font-bold bg-[#181e2b] px-2.5 py-1 rounded-md border border-[#222939] shrink-0">
                    My Profile
                  </span>
                </Link>
              )}

              {navLinks.map((l) => (
                <Link key={l.label} to={l.href} onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b] font-semibold">
                  {l.label}
                </Link>
              ))}
              <hr className="my-2 border-[#222939]" />
              {isAuthenticated ? (
                <>
                  <Link to="/post-property" onClick={() => setMobileOpen(false)} className="btn-primary w-full justify-center mt-2 mb-3">
                    <Building2 size={16} /> Post Property
                  </Link>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b] font-medium">
                    <User size={18} className="text-[#f59e0b]" /> My Profile
                  </Link>
                  <Link to="/my-listings" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b] font-medium">
                    <Building2 size={18} className="text-[#657086]" /> My Listings
                  </Link>
                  <Link to="/favorites" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b] font-medium">
                    <Heart size={18} className="text-[#657086]" /> My Favorites
                  </Link>
                  <Link to="/terms" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b] font-medium">
                    <Shield size={18} className="text-[#657086]" /> Legal & Policies
                  </Link>
                  {user?.role === 'ADMIN' && (
                    <Link to="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b] font-medium">
                      <LayoutDashboard size={18} className="text-[#657086]" /> Admin Dashboard
                    </Link>
                  )}
                  <hr className="my-2 border-[#222939]" />
                  <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-rose-400 font-medium hover:bg-rose-500/10 rounded-lg text-left">
                    <LogOut size={18} /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 text-[#96a1b4] hover:text-[#f3f5f8] font-medium hover:bg-[#181e2b] rounded-lg">
                    <User size={18} className="text-[#657086]" /> Login
                  </Link>
                  <Link to="/post-property" onClick={() => setMobileOpen(false)} className="btn-primary w-full justify-center mt-2">
                    <Building2 size={16} /> Post Property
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
