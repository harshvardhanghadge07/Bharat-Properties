import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Building2,
  Users,
  MessageSquare,
  MailWarning,
  TrendingUp,
  Eye,
  Search,
  PhoneCall,
  UserPlus,
  Percent,
  Activity,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts'
import { analyticsApi } from '../../services/api'
import { TYPE_LABELS } from '../../utils/helpers'
import Skeleton from '../../components/ui/Skeleton'
import AdminNav from '../../components/ui/AdminNav'

const COLORS = ['#3B82F6', '#38BDF8', '#10B981', '#A78BFA', '#FB7185', '#14B8A6', '#F97316', '#EAB308']

export default function AdminAnalytics() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: analyticsApi.getOverview,
  })

  if (isLoading) {
    return (
      <div className="pt-16 min-h-screen bg-[#05070b] pb-16">
        <AdminNav />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-80 rounded-2xl" />
            <Skeleton className="h-80 rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  const t = data?.totals || {}
  const e = data?.engagement30d || {}

  const cards = [
    { icon: Building2,    label: 'Total Properties', value: t.properties || 0, color: 'bg-sky-500/15 text-sky-400 border border-sky-500/30' },
    { icon: TrendingUp,   label: 'Active Listings',  value: t.active || 0,     color: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
    { icon: Users,        label: 'Registered Users', value: t.users || 0,      color: 'bg-purple-500/15 text-purple-400 border border-purple-500/30' },
    { icon: MessageSquare,label: 'Total Inquiries',  value: t.inquiries || 0,  color: 'bg-[#3b82f6]/15 text-[#3b82f6] border border-[#3b82f6]/30' },
  ]

  const engagementCards = [
    { icon: Users,        label: 'Unique Visitors',      value: (e.uniqueVisitors || 0).toLocaleString('en-IN'), color: 'text-sky-400' },
    { icon: Activity,     label: 'Page Views',           value: (e.pageViews || 0).toLocaleString('en-IN'),      color: 'text-[#60a5fa]' },
    { icon: Eye,          label: 'Property Views',       value: (e.propertyViews || 0).toLocaleString('en-IN'),  color: 'text-indigo-400' },
    { icon: Search,       label: 'Searches',             value: (e.searches || 0).toLocaleString('en-IN'),       color: 'text-purple-400' },
    { icon: PhoneCall,    label: 'WhatsApp Clicks',      value: (e.whatsappClicks || 0).toLocaleString('en-IN'), color: 'text-emerald-400' },
    { icon: MessageSquare,label: 'Tracked Inquiries',    value: (e.inquiries || 0).toLocaleString('en-IN'),      color: 'text-[#3b82f6]' },
    { icon: UserPlus,     label: 'Registrations',        value: (e.registrations || 0).toLocaleString('en-IN'),  color: 'text-amber-400' },
    { icon: Percent,      label: 'Lead Conversion Rate', value: `${e.leadConversionRate ?? 0}%`,                 color: 'text-emerald-400' },
  ]

  const tooltipStyle = { backgroundColor: '#0e131d', borderColor: '#20293a', color: '#f4f7fc', borderRadius: '8px' }

  return (
    <div className="pt-16 min-h-screen bg-[#05070b] pb-16">
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="mb-6">
          <p className="estate-eyebrow mb-1">Admin</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#f4f7fc]">Analytics Dashboard</h1>
          <p className="text-[#94a3b8] text-sm">Overview of properties, users, and inquiries</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {cards.map(({ icon: Icon, label, value, color }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-5">
              <div className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={20} />
              </div>
              <p className="text-2xl font-extrabold text-[#f4f7fc]">{value.toLocaleString('en-IN')}</p>
              <p className="text-[#94a3b8] text-xs">{label}</p>
            </motion.div>
          ))}
        </div>

        {/* Unread inquiries banner */}
        {t.unreadInquiries > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 mb-8 flex items-center gap-2 text-sm text-amber-300">
            <MailWarning size={16} /> You have <b>{t.unreadInquiries}</b> unread {t.unreadInquiries === 1 ? 'inquiry' : 'inquiries'}.
          </div>
        )}

        {/* Consent-gated 30-day engagement metrics */}
        <section className="mb-8" aria-labelledby="engagement-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h2 id="engagement-heading" className="text-base font-bold text-[#f4f7fc]">
              Engagement & Conversions (Last 30 Days)
            </h2>
            <p className="text-[11px] text-[#64748b]">
              Tracked only from visitors who accept cookies
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {engagementCards.map(({ icon: Icon, label, value, color }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-[#94a3b8]">{label}</span>
                  <Icon size={15} className={color} />
                </div>
                <p className="text-xl sm:text-2xl font-extrabold text-[#f4f7fc] tabular-nums">{value}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Listings by city */}
          <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-6">
            <h2 className="font-bold text-[#f4f7fc] mb-4">Top Cities by Listings</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data?.byCity || []} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#20293a" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                <YAxis type="category" dataKey="city" width={90} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#161d2b' }} />
                <Bar dataKey="count" fill="#3B82F6" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Listings by property type */}
          <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-6">
            <h2 className="font-bold text-[#f4f7fc] mb-4">Listings by Property Type</h2>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={(data?.byType || []).map((d) => ({ ...d, type: TYPE_LABELS[d.type] || d.type }))}
                  dataKey="count"
                  nameKey="type"
                  cx="50%" cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {(data?.byType || []).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#f4f7fc' }} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mb-6">
          <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-6">
            <h2 className="font-bold text-[#f4f7fc] mb-4">New Listings (Last 6 Months)</h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={data?.listingsPerMonth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#20293a" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2.5} dot={{ r: 4, fill: '#3B82F6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0e131d] border border-[#20293a] rounded-2xl p-6">
          <h2 className="font-bold text-[#f4f7fc] mb-4">Most Recent Inquiries</h2>
          {data?.recentInquiries?.length ? (
            <div className="space-y-3">
              {data.recentInquiries.map((inq) => (
                <div key={inq._id} className="flex items-center justify-between p-3 bg-[#161d2b] border border-[#20293a] rounded-xl text-sm">
                  <div>
                    <p className="font-semibold text-[#f4f7fc]">{inq.name}</p>
                    <p className="text-[#94a3b8] text-xs">{inq.property?.title} · {inq.property?.city}</p>
                  </div>
                  <span className="text-xs text-[#64748b]">{new Date(inq.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#64748b]">No inquiries yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
