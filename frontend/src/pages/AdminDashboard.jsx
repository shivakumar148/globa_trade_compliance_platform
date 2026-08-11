import React, { useState, useEffect } from 'react'
import { adminAPI } from '../api'
import { formatDateTime, ROLE_LABELS } from '../utils'
import { Users, Building2, Shield, RefreshCw, Search, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'

const TABS = ['Overview', 'Users', 'Organizations', 'Audit Log']

export default function AdminDashboard() {
  const [tab, setTab] = useState('Overview')
  const [dashData, setDashData] = useState(null)
  const [users, setUsers] = useState([])
  const [orgs, setOrgs] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    Promise.all([
      adminAPI.getDashboard(),
      adminAPI.getUsers(),
      adminAPI.getOrganizations(),
      adminAPI.getAuditLogs()
    ]).then(([d, u, o, a]) => {
      setDashData(d.data)
      setUsers(u.data)
      setOrgs(o.data)
      setAuditLogs(a.data)
    }).catch(() => toast.error('Failed to load admin data'))
    .finally(() => setLoading(false))
  }, [])

  const updateUserStatus = async (id, status) => {
    await adminAPI.updateUserStatus(id, status)
    toast.success('User status updated')
    const res = await adminAPI.getUsers()
    setUsers(res.data)
  }

  const verifyOrg = async (id, status) => {
    await adminAPI.verifyOrganization(id, status)
    toast.success('Organization verification updated')
    const res = await adminAPI.getOrganizations()
    setOrgs(res.data)
  }

  const filteredUsers = users.filter(u =>
    !search || u.fullName.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
    </div>
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Shield className="w-6 h-6 text-purple-400" />
            Admin Panel
          </h1>
          <p className="text-dark-400 text-sm mt-1">System administration and management</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-dark-700">
        <div className="flex gap-1">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all -mb-px
                ${tab === t ? 'border-primary-500 text-primary-400' : 'border-transparent text-dark-500 hover:text-dark-300'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Overview */}
      {tab === 'Overview' && dashData && (
        <div className="animate-fade-in">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Complaints', value: dashData.totalComplaints, icon: '📋', color: 'text-blue-400' },
              { label: 'Total Users', value: dashData.totalUsers, icon: '👥', color: 'text-emerald-400' },
              { label: 'Organizations', value: dashData.totalOrganizations, icon: '🏢', color: 'text-purple-400' },
              { label: 'Pending Verifications', value: dashData.pendingVerifications, icon: '⏳', color: 'text-yellow-400' },
            ].map(({ label, value, icon, color }) => (
              <div key={label} className="card text-center">
                <span className="text-2xl mb-2 block">{icon}</span>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                <p className="text-xs text-dark-500 mt-1">{label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Resolution Rate', value: `${dashData.resolutionRate || 74}%`, color: '#10b981' },
              { label: 'SLA Compliance', value: '88%', color: '#3b82f6' },
              { label: 'Avg Resolution', value: '12.4d', color: '#8b5cf6' },
            ].map(({ label, value, color }) => (
              <div key={label} className="card">
                <p className="text-xs text-dark-500 mb-2">{label}</p>
                <p className="text-xl font-bold" style={{ color }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'Users' && (
        <div className="space-y-4 animate-fade-in">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input type="text" placeholder="Search users..." value={search}
              onChange={e => setSearch(e.target.value)} className="input-field pl-9" />
          </div>
          <div className="table-container">
            <table className="table-base">
              <thead className="table-header">
                <tr>
                  <th className="table-th">User</th>
                  <th className="table-th">Role</th>
                  <th className="table-th">Organization</th>
                  <th className="table-th">Country</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Last Login</th>
                  <th className="table-th">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-dark-900">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="table-row">
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary-500/20 flex items-center justify-center text-xs font-bold text-primary-400">
                          {u.fullName?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-dark-200">{u.fullName}</p>
                          <p className="text-xs text-dark-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-td">
                      <span className="badge badge-blue text-xs">{ROLE_LABELS[u.role] || u.role}</span>
                    </td>
                    <td className="table-td text-xs text-dark-400">{u.organizationName || '—'}</td>
                    <td className="table-td text-xs text-dark-400">{u.country || '—'}</td>
                    <td className="table-td">
                      <span className={`badge text-xs ${
                        u.status === 'ACTIVE' ? 'badge-green' :
                        u.status === 'SUSPENDED' ? 'badge-red' : 'badge-yellow'
                      }`}>{u.status}</span>
                    </td>
                    <td className="table-td text-xs text-dark-500">{u.lastLogin ? formatDateTime(u.lastLogin) : 'Never'}</td>
                    <td className="table-td">
                      <select
                        value={u.status}
                        onChange={e => updateUserStatus(u.id, e.target.value)}
                        className="text-xs bg-dark-800 border border-dark-600 rounded px-2 py-1 text-dark-300">
                        <option value="ACTIVE">Active</option>
                        <option value="SUSPENDED">Suspend</option>
                        <option value="BANNED">Ban</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Organizations Tab */}
      {tab === 'Organizations' && (
        <div className="animate-fade-in table-container">
          <table className="table-base">
            <thead className="table-header">
              <tr>
                <th className="table-th">Organization</th>
                <th className="table-th">Type</th>
                <th className="table-th">Country</th>
                <th className="table-th">Verification</th>
                <th className="table-th">Reputation</th>
                <th className="table-th">Complaints</th>
                <th className="table-th">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-dark-900">
              {orgs.map(org => (
                <tr key={org.id} className="table-row">
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded bg-dark-700 flex items-center justify-center">
                        <Building2 className="w-3.5 h-3.5 text-dark-400" />
                      </div>
                      <span className="text-sm font-medium text-dark-200">{org.name}</span>
                    </div>
                  </td>
                  <td className="table-td"><span className="badge badge-blue text-xs">{org.type?.replace('_',' ')}</span></td>
                  <td className="table-td text-xs text-dark-400">{org.country}</td>
                  <td className="table-td">
                    <span className={`badge text-xs ${
                      org.verificationStatus === 'VERIFIED' ? 'badge-green' :
                      org.verificationStatus === 'PENDING' ? 'badge-yellow' : 'badge-red'
                    }`}>{org.verificationStatus}</span>
                  </td>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-dark-700 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${org.reputationScore}%` }} />
                      </div>
                      <span className="text-xs text-dark-300">{org.reputationScore?.toFixed(0)}</span>
                    </div>
                  </td>
                  <td className="table-td text-xs text-dark-300">{org.totalComplaints}</td>
                  <td className="table-td">
                    <select value={org.verificationStatus}
                      onChange={e => verifyOrg(org.id, e.target.value)}
                      className="text-xs bg-dark-800 border border-dark-600 rounded px-2 py-1 text-dark-300">
                      <option value="VERIFIED">Verified</option>
                      <option value="PENDING">Pending</option>
                      <option value="REJECTED">Rejected</option>
                      <option value="SUSPENDED">Suspended</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Audit Log Tab */}
      {tab === 'Audit Log' && (
        <div className="animate-fade-in table-container">
          <table className="table-base">
            <thead className="table-header">
              <tr>
                <th className="table-th">Action</th>
                <th className="table-th">User</th>
                <th className="table-th">Case</th>
                <th className="table-th">Details</th>
                <th className="table-th">Timestamp</th>
              </tr>
            </thead>
            <tbody className="bg-dark-900">
              {auditLogs.map(log => (
                <tr key={log.id} className="table-row">
                  <td className="table-td">
                    <span className="font-mono text-xs text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded">
                      {log.action}
                    </span>
                  </td>
                  <td className="table-td text-xs text-dark-300">{log.userName}</td>
                  <td className="table-td">
                    {log.caseNumber && (
                      <span className="font-mono text-xs text-dark-400">{log.caseNumber}</span>
                    )}
                  </td>
                  <td className="table-td text-xs text-dark-400 max-w-[200px] truncate">{log.details}</td>
                  <td className="table-td text-xs text-dark-500">{formatDateTime(log.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
