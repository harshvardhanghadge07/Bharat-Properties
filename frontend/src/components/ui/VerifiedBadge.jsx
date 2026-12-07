import { BadgeCheck } from 'lucide-react'

export default function VerifiedBadge({ size = 'sm', className = '' }) {
  const sizes = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1',
  }
  return (
    <span className={`inline-flex items-center ${sizes[size]} rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold ${className}`}>
      <BadgeCheck size={size === 'sm' ? 11 : 13} className="shrink-0" />
      Verified
    </span>
  )
}
