import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { complaintsAPI } from '../api'
import { STATUS_CONFIG, SEVERITY_CONFIG, CATEGORY_LABELS, formatCurrency, formatDate, getSLAStatus } from '../utils'
import { Search, Filter, Plus, AlertTriangle, RefreshCw, ChevronLeft, ChevronRight, Eye } from 'lucide-react'

const STATUSES = ['', 'SUBMITTED','UNDER_VERIFICATION','VERIFIED','RESPONDENT_NOTIFIED',
  'RESPONSE_RECEIVED','INVESTIGATION','NEGOTIATION','RESOLUTION_PROPOSED',
  'ACCEPTED','REJECTED','ESCALATED','RESOLVED','CLOSED']

export default function ComplaintsList() {
  const [complaints, setComplaints] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [filters, setFilters] = useState({ search: '', status: '', severity: '', category: '' })
  const [showFilters, setShowFilters] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const searchQ = searchParams.get('search') || ''
    if (searchQ) setFilters(f => ({ ...f, search: searchQ }))
  }, [searchParams])

  const fetchComplaints = () => {
    setLoading(true)
    complaintsAPI.list({ ...filters, page, size: 10 }).then(res => {
      setComplaints(res.data.content || [])
      setTotal(res.data.totalElements || 0)
    }).catch(() => setComplaints([])).finally(() => setLoading(false))
  }

  useEffect(() => { fetchComplaints() }, [page, filters])

  const totalPages = Math.ceil(total / 10)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Complaints</h1>
          <p className="text-dark-400 text-sm mt-1">{total} total complaints in the system</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchComplaints} className="btn-secondary p-2.5">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button onClick={() => navigate('/complaints/new')} className="btn-primary">
            <Plus className="w-4 h-4" /> New Complaint
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="card p-4">
        <div className="flex gap-3 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input
              type="text"
              placeholder="Search by case ID, title, company..."
              value={filters.search}
              onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
              className="input-field pl-9"
            />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary">
            <Filter className="w-4 h-4" />
            Filters
            {(filters.status || filters.severity || filters.category) && (
              <span className="w-2 h-2 bg-primary-500 rounded-full" />
            )}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-dark-700 animate-fade-in">
            <div>
              <label className="input-label">Status</label>
              <select className="select-field" value={filters.status}
                onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
                <option value="">All Statuses</option>
                {STATUSES.filter(Boolean).map(s => (
                  <option key={s} value={s}>{STATUS_CONFIG[s]?.label || s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Severity</label>
              <select className="select-field" value={filters.severity}
                onChange={e => setFilters(f => ({ ...f, severity: e.target.value }))}>
                <option value="">All Severities</option>
                {['LOW','MEDIUM','HIGH','CRITICAL'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Category</label>
              <select className="select-field" value={filters.category}
                onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
                <option value="">All Categories</option>
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="table-base">
          <thead className="table-header">
            <tr>
              <th className="table-th">Case ID</th>
              <th className="table-th">Title</th>
              <th className="table-th">Status</th>
              <th className="table-th">Severity</th>
              <th className="table-th">Category</th>
              <th className="table-th">Complainant</th>
              <th className="table-th">Disputed Value</th>
              <th className="table-th">SLA</th>
              <th className="table-th">Risk</th>
              <th className="table-th">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-dark-900">
            {loading ? (
              <tr><td colSpan={10} className="table-td text-center py-12">
                <div className="flex items-center justify-center gap-2 text-dark-400">
                  <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  Loading complaints...
                </div>
              </td></tr>
            ) : complaints.length === 0 ? (
              <tr><td colSpan={10} className="table-td text-center py-12">
                <AlertTriangle className="w-8 h-8 text-dark-500 mx-auto mb-2" />
                <p className="text-dark-400">No complaints found</p>
                <button onClick={() => navigate('/complaints/new')} className="btn-primary mt-3 mx-auto">
                  <Plus className="w-4 h-4" /> File First Complaint
                </button>
              </td></tr>
            ) : (
              complaints.map(c => {
                const sla = getSLAStatus(c.slaDeadline)
                const statusCfg = STATUS_CONFIG[c.status] || {}
                const sevCfg = SEVERITY_CONFIG[c.severity] || {}
                return (
                  <tr key={c.id} className="table-row cursor-pointer" onClick={() => navigate(`/complaints/${c.id}`)}>
                    <td className="table-td">
                      <span className="font-mono text-xs text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded">
                        {c.caseNumber}
                      </span>
                    </td>
                    <td className="table-td">
                      <div className="max-w-[200px]">
                        <p className="font-medium text-dark-100 truncate text-sm">{c.title}</p>
                        <p className="text-xs text-dark-500">{formatDate(c.createdAt)}</p>
                      </div>
                    </td>
                    <td className="table-td">
                      <span className={statusCfg.color || 'badge-gray'}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot || 'bg-dark-400'}`} />
                        {statusCfg.label || c.status}
                      </span>
                    </td>
                    <td className="table-td">
                      <span className={sevCfg.color || 'badge-gray'}>{sevCfg.label || c.severity}</span>
                    </td>
                    <td className="table-td">
                      <span className="text-xs text-dark-300">{CATEGORY_LABELS[c.category] || c.category}</span>
                    </td>
                    <td className="table-td">
                      <div>
                        <p className="text-sm text-dark-200">{c.complainantOrg || c.complainantName || '—'}</p>
                        <p className="text-xs text-dark-500">{c.countryOfOrigin} → {c.destinationCountry}</p>
                      </div>
                    </td>
                    <td className="table-td font-medium text-dark-100">
                      {formatCurrency(c.disputedValue, c.currency)}
                    </td>
                    <td className="table-td">
                      <span className={`text-xs font-medium ${sla.color}`}>{sla.label}</span>
                    </td>
                    <td className="table-td">
                      {c.riskScore != null && (
                        <div className="flex items-center gap-1.5">
                          <div className="w-12 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                            <div className="h-full rounded-full"
                              style={{
                                width: `${c.riskScore}%`,
                                background: c.riskScore >= 70 ? '#ef4444' : c.riskScore >= 40 ? '#f59e0b' : '#10b981'
                              }} />
                          </div>
                          <span className={`text-xs font-semibold ${
                            c.riskScore >= 70 ? 'text-red-400' : c.riskScore >= 40 ? 'text-yellow-400' : 'text-emerald-400'
                          }`}>{c.riskScore}</span>
                        </div>
                      )}
                    </td>
                    <td className="table-td" onClick={e => e.stopPropagation()}>
                      <button onClick={() => navigate(`/complaints/${c.id}`)}
                        className="p-1.5 hover:bg-dark-700 rounded-lg transition-colors text-dark-400 hover:text-primary-400">
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-dark-400">
            Showing {page * 10 + 1}–{Math.min((page+1) * 10, total)} of {total}
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}
              className="btn-secondary p-2 disabled:opacity-40">
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => (
              <button key={i} onClick={() => setPage(i)}
                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors
                  ${page === i ? 'bg-primary-600 text-white' : 'bg-dark-800 text-dark-400 hover:bg-dark-700'}`}>
                {i + 1}
              </button>
            ))}
            <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1}
              className="btn-secondary p-2 disabled:opacity-40">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
