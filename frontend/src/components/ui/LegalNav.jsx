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
    <div className="bg-[#080a0f]/90 backdrop-blur-md border-b border-[#222939] sticky top-16 z-30 mb-8">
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
                  ? 'bg-[#f59e0b] text-[#080a0f]'
                  : 'text-[#96a1b4] hover:text-[#f3f5f8] hover:bg-[#181e2b]'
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
