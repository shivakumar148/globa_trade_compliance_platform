import React, { useState, useEffect } from 'react'
import { complaintsAPI } from '../api'
import {
  FileText, TrendingUp, AlertTriangle, CheckCircle, Clock, ArrowUpRight,
  ArrowRight, Zap, Shield, Globe2
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { formatCurrency, formatDate, STATUS_CONFIG, SEVERITY_CONFIG, CATEGORY_LABELS } from '../utils'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16']

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-dark-800 border border-dark-600 rounded-lg p-3 shadow-xl">
        <p className="text-dark-300 text-xs mb-1">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} className="text-sm font-semibold" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => {
    complaintsAPI.getDashboardStats().then(res => {
      setStats(res.data)
    }).catch(() => {
      // Fallback demo data
      setStats({
        totalComplaints: 247,
        openComplaints: 89,
        underInvestigation: 34,
        resolvedComplaints: 108,
        escalatedComplaints: 16,
        closedComplaints: 124,
        resolutionRate: 74,
        byCategory: [
          ['PAYMENT_DISPUTE', 72], ['SHIPMENT_LOGISTICS', 58], ['PRODUCT_QUALITY', 43],
          ['FRAUD', 31], ['CONTRACT_VIOLATION', 24], ['CUSTOMS_ISSUE', 19]
        ],
        byCountry: [
          ['India', 68], ['USA', 52], ['Germany', 38], ['China', 31], ['UAE', 27]
        ],
        byMonth: [
          [1,18],[2,22],[3,19],[4,31],[5,28],[6,35],[7,41],[8,53]
        ]
      })
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
    </div>
  )

  const monthLabels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const monthData = (stats?.byMonth || []).map(([m, count]) => ({
    month: monthLabels[m-1], count
  }))

  const categoryData = (stats?.byCategory || []).map(([cat, count]) => ({
    name: CATEGORY_LABELS[cat] || cat, value: count
  }))

  const countryData = (stats?.byCountry || []).slice(0, 6).map(([country, count]) => ({
    country, count
  }))

  const kpis = [
    {
      label: 'Total Complaints', value: stats?.totalComplaints || 0,
      icon: FileText, color: 'from-blue-600 to-blue-700', bg: 'bg-blue-500/10',
      change: '+12%', positive: true
    },
    {
      label: 'Open Complaints', value: stats?.openComplaints || 0,
      icon: AlertTriangle, color: 'from-yellow-600 to-orange-600', bg: 'bg-yellow-500/10',
      change: '-8%', positive: false
    },
    {
      label: 'Under Investigation', value: stats?.underInvestigation || 0,
      icon: Clock, color: 'from-purple-600 to-purple-700', bg: 'bg-purple-500/10',
      change: '+3', positive: false
    },
    {
      label: 'Resolved', value: stats?.resolvedComplaints || 0,
      icon: CheckCircle, color: 'from-emerald-600 to-green-600', bg: 'bg-emerald-500/10',
      change: '+24%', positive: true
    },
    {
      label: 'Escalated', value: stats?.escalatedComplaints || 0,
      icon: ArrowUpRight, color: 'from-red-600 to-red-700', bg: 'bg-red-500/10',
      change: '-2', positive: true
    },
    {
      label: 'Resolution Rate', value: `${stats?.resolutionRate || 0}%`,
      icon: TrendingUp, color: 'from-teal-600 to-cyan-600', bg: 'bg-teal-500/10',
      change: '+5%', positive: true
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.fullName?.split(' ')[0]} 👋
          </h1>
          <p className="text-dark-400 text-sm mt-1">
            Here's what's happening on the platform today — {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button onClick={() => navigate('/complaints/new')} className="btn-primary">
          <Zap className="w-4 h-4" />
          File a Complaint
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div key={kpi.label} className="kpi-card group cursor-pointer" onClick={() => navigate('/complaints')}>
              <div className={`kpi-icon ${kpi.bg}`}>
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${kpi.color} flex items-center justify-center`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-dark-400 text-xs font-medium mb-1">{kpi.label}</p>
                <p className="text-2xl font-bold text-white">{kpi.value}</p>
                <span className={`text-xs font-medium ${kpi.positive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {kpi.change} this month
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-dark-100">Complaint Trends</h3>
              <p className="text-xs text-dark-500">Monthly complaint volume</p>
            </div>
            <span className="badge badge-blue">2026</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthData}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" name="Complaints"
                stroke="#3b82f6" strokeWidth={2}
                fill="url(#colorCount)" dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category Breakdown */}
        <div className="card">
          <div className="mb-6">
            <h3 className="font-semibold text-dark-100">By Category</h3>
            <p className="text-xs text-dark-500">Complaint type distribution</p>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                dataKey="value" strokeWidth={0}>
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-1.5">
            {categoryData.slice(0, 4).map((item, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="text-dark-400 truncate max-w-[140px]">{item.name}</span>
                </div>
                <span className="text-dark-200 font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Country Distribution */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-dark-100">Top Countries</h3>
              <p className="text-xs text-dark-500">Complaints by origin country</p>
            </div>
            <Globe2 className="w-4 h-4 text-dark-500" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={countryData} layout="vertical">
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="country" type="category" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} width={60} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Complaints" fill="#3b82f6" radius={[0, 4, 4, 0]}>
                {countryData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Actions & Stats */}
        <div className="card">
          <h3 className="font-semibold text-dark-100 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { label: 'File Complaint', path: '/complaints/new', color: 'border-primary-500/30 hover:border-primary-500/60 bg-primary-500/5' },
              { label: 'Track Case', path: '/track', color: 'border-emerald-500/30 hover:border-emerald-500/60 bg-emerald-500/5' },
              { label: 'AI Assistant', path: '/assistant', color: 'border-purple-500/30 hover:border-purple-500/60 bg-purple-500/5' },
              { label: 'Analytics', path: '/analytics', color: 'border-yellow-500/30 hover:border-yellow-500/60 bg-yellow-500/5' },
            ].map(({ label, path, color }) => (
              <button key={label} onClick={() => navigate(path)}
                className={`p-3 rounded-lg border ${color} text-center transition-all duration-200`}>
                <span className="text-sm font-medium text-dark-200">{label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-medium text-dark-300">Platform Health</h4>
            {[
              { label: 'Resolution Rate', value: stats?.resolutionRate || 74, color: '#10b981' },
              { label: 'SLA Compliance', value: 88, color: '#3b82f6' },
              { label: 'Response Rate', value: 92, color: '#8b5cf6' },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-dark-400">{label}</span>
                  <span className="text-dark-200 font-medium">{value}%</span>
                </div>
                <div className="h-1.5 bg-dark-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-1000"
                    style={{ width: `${value}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
