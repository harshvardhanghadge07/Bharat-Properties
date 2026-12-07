import { Link, useLocation } from 'react-router-dom'
import { FileText, Shield, RotateCcw } from 'lucide-react'

export default function LegalNav() {
  const location = useLocation()
  const path = location.pathname

  const links = [
    { label: 'Terms of Service', href: '/terms', icon: FileText },
    { label: 'Privacy Policy', href: '/privacy', icon: Shield },
    { label: 'Refund Policy', href: '/refund', icon: RotateCcw },
  ]

  return (
    <div className="bg-[#05070b]/90 backdrop-blur-md border-b border-[#20293a] sticky top-16 z-30 mb-8">
      <div className="max-w-4xl mx-auto px-4 flex items-center justify-center sm:justify-start gap-2 overflow-x-auto py-2.5 scrollbar-none">
        {links.map((item) => {
          const Icon = item.icon
          const isActive = path === item.href
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-[#3b82f6] text-white'
                  : 'text-[#94a3b8] hover:text-[#f4f7fc] hover:bg-[#161d2b]'
              }`}
            >
              <Icon size={15} />
              {item.label}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
