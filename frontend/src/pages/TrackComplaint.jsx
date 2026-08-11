import React, { useState } from 'react'
import { complaintsAPI } from '../api'
import { STATUS_CONFIG, formatCurrency, formatDate } from '../utils'
import { Search, Globe, Clock, AlertTriangle } from 'lucide-react'

export default function TrackComplaint() {
  const [caseNumber, setCaseNumber] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!caseNumber.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await complaintsAPI.track(caseNumber.trim())
      setResult(res.data)
    } catch {
      setError('Case not found. Please check the case number and try again.')
    } finally {
      setLoading(false)
    }
  }

  const statusCfg = result ? STATUS_CONFIG[result.status] || {} : {}

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-6">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Globe className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Track Your Complaint</h1>
        <p className="text-dark-400">Enter your case number to get real-time status updates</p>
      </div>

      {/* Search Form */}
      <div className="w-full max-w-lg">
        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
            <input
              type="text"
              value={caseNumber}
              onChange={e => setCaseNumber(e.target.value)}
              placeholder="e.g., GTR-2026-IN-000124"
              className="input-field pl-9 py-3 text-base"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary px-6 py-3">
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : 'Track'}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm mb-4 animate-fade-in">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="card animate-fade-in">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="font-mono text-primary-400 text-sm bg-primary-500/10 px-2 py-0.5 rounded">
                  {result.caseNumber}
                </span>
                <h2 className="text-lg font-semibold text-white mt-2">{result.title}</h2>
              </div>
              <span className={`${statusCfg.color || 'badge-gray'} flex items-center gap-1`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                {statusCfg.label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Category', result.category?.replace(/_/g, ' ')],
                ['Severity', result.severity],
                ['Filed On', formatDate(result.createdAt)],
                ['Last Updated', formatDate(result.updatedAt)],
              ].map(([label, value]) => (
                <div key={label} className="p-3 bg-dark-800 rounded-lg">
                  <p className="text-xs text-dark-500 mb-0.5">{label}</p>
                  <p className="text-dark-200 font-medium">{value || '—'}</p>
                </div>
              ))}
            </div>

            {result.slaDeadline && (
              <div className="mt-4 flex items-center gap-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <Clock className="w-4 h-4 text-blue-400" />
                <span className="text-xs text-blue-400">
                  Target resolution by: <strong>{formatDate(result.slaDeadline)}</strong>
                </span>
              </div>
            )}
          </div>
        )}

        <p className="text-center text-xs text-dark-600 mt-6">
          Have an account?{' '}
          <a href="/login" className="text-primary-400 hover:underline">Sign in</a>
          {' '}for full details • {' '}
          <a href="/" className="text-primary-400 hover:underline">Go home</a>
        </p>
      </div>
    </div>
  )
}
