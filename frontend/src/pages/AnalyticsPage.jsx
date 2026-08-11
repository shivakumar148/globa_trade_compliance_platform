import React, { useState, useEffect } from 'react'
import { complaintsAPI } from '../api'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts'
import { CATEGORY_LABELS, formatCurrency } from '../utils'
import { TrendingUp, Globe, BarChart3 } from 'lucide-react'

const COLORS = ['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#06b6d4','#84cc16','#f97316']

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

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    complaintsAPI.getDashboardStats().then(res => setStats(res.data)).catch(() => {
      setStats({
        totalComplaints: 247, openComplaints: 89, resolvedComplaints: 108,
        escalatedComplaints: 16, resolutionRate: 74,
        byCategory: [
          ['PAYMENT_DISPUTE', 72], ['SHIPMENT_LOGISTICS', 58], ['PRODUCT_QUALITY', 43],
          ['FRAUD', 31], ['CONTRACT_VIOLATION', 24], ['CUSTOMS_ISSUE', 19], ['DOCUMENTATION_ERROR', 13]
        ],
        byCountry: [
          ['India', 68], ['USA', 52], ['Germany', 38], ['China', 31], ['UAE', 27], ['UK', 21], ['Japan', 16]
        ],
        byMonth: [[1,18],[2,22],[3,19],[4,31],[5,28],[6,35],[7,41],[8,53]],
        bySeverity: [['LOW',42],['MEDIUM',98],['HIGH',74],['CRITICAL',33]],
        avgResolutionDays: 12.4,
        slaComplianceRate: 88
      })
    })
  }, [])

  if (!stats) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
    </div>
  )

  const monthLabels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const monthData = (stats.byMonth || []).map(([m, count]) => ({ month: monthLabels[m-1], count }))
  const catData = (stats.byCategory || []).map(([cat, val]) => ({ name: CATEGORY_LABELS[cat] || cat, value: val }))
  const countryData = (stats.byCountry || []).map(([c, v]) => ({ country: c, complaints: v }))
  const sevData = (stats.bySeverity || []).map(([s, v]) => ({ name: s, value: v }))

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics & Insights</h1>
        <p className="text-dark-400 text-sm mt-1">Comprehensive view of platform complaint data and trends</p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Cases', value: stats.totalComplaints, color: 'text-blue-400' },
          { label: 'Resolution Rate', value: `${stats.resolutionRate}%`, color: 'text-emerald-400' },
          { label: 'Avg Resolution Days', value: `${stats.avgResolutionDays || 12.4}d`, color: 'text-yellow-400' },
          { label: 'SLA Compliance', value: `${stats.slaComplianceRate || 88}%`, color: 'text-purple-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card text-center">
            <p className="text-dark-500 text-xs mb-2">{label}</p>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Monthly Trend */}
      <div className="card">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-4 h-4 text-primary-400" />
          <h3 className="font-semibold text-dark-100">Monthly Complaint Volume (2026)</h3>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={monthData}>
            <defs>
              <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="count" name="Complaints" stroke="#3b82f6" strokeWidth={2}
              fill="url(#grad1)" dot={{ fill: '#3b82f6', strokeWidth: 0, r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Category + Severity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-4 h-4 text-purple-400" />
            <h3 className="font-semibold text-dark-100">By Category</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={catData.slice(0, 6)}>
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false}
                tickFormatter={v => v.split(' ')[0]} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Complaints" radius={[4, 4, 0, 0]}>
                {catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-6">
            <Globe className="w-4 h-4 text-emerald-400" />
            <h3 className="font-semibold text-dark-100">By Country</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={countryData} layout="vertical">
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="country" type="category" tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={false} tickLine={false} width={55} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="complaints" name="Complaints" radius={[0, 4, 4, 0]}>
                {countryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Severity + Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h3 className="font-semibold text-dark-100 mb-6">Severity Distribution Over Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={[
              { month: 'Jun', LOW: 12, MEDIUM: 24, HIGH: 15, CRITICAL: 8 },
              { month: 'Jul', LOW: 15, MEDIUM: 28, HIGH: 20, CRITICAL: 10 },
              { month: 'Aug', LOW: 10, MEDIUM: 32, HIGH: 25, CRITICAL: 14 },
            ]}>
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#64748b' }} />
              <Bar dataKey="LOW" name="Low" fill="#10b981" radius={[4, 4, 0, 0]} stackId="a" />
              <Bar dataKey="MEDIUM" name="Medium" fill="#f59e0b" radius={[0, 0, 0, 0]} stackId="a" />
              <Bar dataKey="HIGH" name="High" fill="#f97316" radius={[0, 0, 0, 0]} stackId="a" />
              <Bar dataKey="CRITICAL" name="Critical" fill="#ef4444" radius={[4, 4, 0, 0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold text-dark-100 mb-4">Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={[
                { name: 'Resolved', value: stats.resolvedComplaints },
                { name: 'Open', value: stats.openComplaints },
                { name: 'Escalated', value: stats.escalatedComplaints },
              ]} cx="50%" cy="50%" innerRadius={40} outerRadius={65}
                dataKey="value" strokeWidth={0}>
                <Cell fill="#10b981" />
                <Cell fill="#3b82f6" />
                <Cell fill="#ef4444" />
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {[
              ['Resolved', stats.resolvedComplaints, '#10b981'],
              ['Open', stats.openComplaints, '#3b82f6'],
              ['Escalated', stats.escalatedComplaints, '#ef4444'],
            ].map(([label, val, color]) => (
              <div key={label} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="text-dark-400">{label}</span>
                </div>
                <span className="text-dark-200 font-medium">{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
