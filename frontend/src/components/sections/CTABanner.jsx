import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function CTABanner() {
  return (
    <section className="estate-container my-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e131d] via-[#111927] to-[#0a0f18] border border-[#3b82f6]/35 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        {/* Subtle coding-blue glow + architectural building wireframe on right (matching video 00:07) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full bg-[#3b82f6]/15 blur-3xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 220 120"
          className="pointer-events-none absolute right-4 bottom-0 h-28 sm:h-36 w-auto text-[#3b82f6]/20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect x="20" y="55" width="38" height="65" rx="2" />
          <rect x="64" y="25" width="48" height="95" rx="2" />
          <rect x="118" y="42" width="42" height="78" rx="2" />
          <rect x="166" y="15" width="44" height="105" rx="2" />
          <path d="M74 42h10M92 42h10M74 58h10M92 58h10M74 74h10M92 74h10M176 34h10M192 34h10M176 50h10M192 50h10M176 66h10M192 66h10" />
        </svg>

        <div className="relative z-10 max-w-lg">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#60a5fa] mb-1.5">
            YOUR PROPERTY
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#f4f7fc]">
            Need to sell fast?
          </h2>
          <p className="text-xs sm:text-sm text-[#94a3b8] mt-1 leading-relaxed">
            List your property for free and reach verified buyers across India.
          </p>
        </div>

        <Link
          to="/post-property"
          className="relative z-10 inline-flex items-center justify-center gap-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-full shadow-lg shadow-blue-500/25 transition-all shrink-0 self-start sm:self-center"
        >
          List your property <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  )
}
