import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Building2, Users, MessageSquare, MailWarning, TrendingUp } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts'
import { analyticsApi } from '../../services/api'
import { TYPE_LABELS } from '../../utils/helpers'
import Skeleton from '../../components/ui/Skeleton'
import AdminNav from '../../components/ui/AdminNav'

const COLORS = ['#F59E0B', '#38BDF8', '#10B981', '#A78BFA', '#FB7185', '#14B8A6', '#F97316', '#EAB308']

export default function AdminAnalytics() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: analyticsApi.getOverview,
  })

  if (isLoading) {
    return (
      <div className="pt-16 min-h-screen bg-[#080a0f] pb-16">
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

  const cards = [
    { icon: Building2,    label: 'Total Properties', value: t.properties || 0, color: 'bg-sky-500/15 text-sky-400 border border-sky-500/30' },
    { icon: TrendingUp,   label: 'Active Listings',  value: t.active || 0,     color: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' },
    { icon: Users,        label: 'Registered Users', value: t.users || 0,      color: 'bg-purple-500/15 text-purple-400 border border-purple-500/30' },
    { icon: MessageSquare,label: 'Total Inquiries',  value: t.inquiries || 0,  color: 'bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30' },
  ]

  const tooltipStyle = { backgroundColor: '#10141d', borderColor: '#222939', color: '#f3f5f8', borderRadius: '8px' }

  return (
    <div className="pt-16 min-h-screen bg-[#080a0f] pb-16">
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="mb-6">
          <p className="estate-eyebrow mb-1">Admin</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#f3f5f8]">Analytics Dashboard</h1>
          <p className="text-[#96a1b4] text-sm">Overview of properties, users, and inquiries</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {cards.map(({ icon: Icon, label, value, color }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="bg-[#10141d] border border-[#222939] rounded-2xl p-5">
              <div className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={20} />
              </div>
              <p className="text-2xl font-extrabold text-[#f3f5f8]">{value.toLocaleString('en-IN')}</p>
              <p className="text-[#96a1b4] text-xs">{label}</p>
            </motion.div>
          ))}
        </div>

        {/* Unread inquiries banner */}
        {t.unreadInquiries > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 mb-8 flex items-center gap-2 text-sm text-amber-300">
            <MailWarning size={16} /> You have <b>{t.unreadInquiries}</b> unread {t.unreadInquiries === 1 ? 'inquiry' : 'inquiries'}.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Listings by city */}
          <div className="bg-[#10141d] border border-[#222939] rounded-2xl p-6">
            <h2 className="font-bold text-[#f3f5f8] mb-4">Top Cities by Listings</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data?.byCity || []} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#222939" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#96a1b4' }} allowDecimals={false} />
                <YAxis type="category" dataKey="city" width={90} tick={{ fontSize: 11, fill: '#96a1b4' }} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#181e2b' }} />
                <Bar dataKey="count" fill="#F59E0B" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Listings by property type */}
          <div className="bg-[#10141d] border border-[#222939] rounded-2xl p-6">
            <h2 className="font-bold text-[#f3f5f8] mb-4">Listings by Property Type</h2>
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
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#f3f5f8' }} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#96a1b4' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mb-6">
          <div className="bg-[#10141d] border border-[#222939] rounded-2xl p-6">
            <h2 className="font-bold text-[#f3f5f8] mb-4">New Listings (Last 6 Months)</h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={data?.listingsPerMonth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222939" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#96a1b4' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#96a1b4' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="count" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 4, fill: '#F59E0B' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#10141d] border border-[#222939] rounded-2xl p-6">
          <h2 className="font-bold text-[#f3f5f8] mb-4">Most Recent Inquiries</h2>
          {data?.recentInquiries?.length ? (
            <div className="space-y-3">
              {data.recentInquiries.map((inq) => (
                <div key={inq._id} className="flex items-center justify-between p-3 bg-[#181e2b] border border-[#222939] rounded-xl text-sm">
                  <div>
                    <p className="font-semibold text-[#f3f5f8]">{inq.name}</p>
                    <p className="text-[#96a1b4] text-xs">{inq.property?.title} · {inq.property?.city}</p>
                  </div>
                  <span className="text-xs text-[#657086]">{new Date(inq.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#657086]">No inquiries yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
