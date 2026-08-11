import React, { useState, useEffect } from 'react'
import { messagesAPI } from '../api'
import { complaintsAPI } from '../api'
import { MessageSquare } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { formatDateTime } from '../utils'

export default function MessagesPage() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    complaintsAPI.list({ page: 0, size: 20 }).then(res => {
      setComplaints(res.data.content || [])
    }).catch(() => setComplaints([])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-primary-400" />
          Messages
        </h1>
        <p className="text-dark-400 text-sm mt-1">
          All case communications. Select a complaint to view its messages.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full" />
        </div>
      ) : complaints.length === 0 ? (
        <div className="card text-center py-12">
          <MessageSquare className="w-10 h-10 text-dark-600 mx-auto mb-3" />
          <p className="text-dark-400">No complaints found. File a complaint first to start messaging.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {complaints.map(c => (
            <div key={c.id}
              onClick={() => navigate(`/complaints/${c.id}?tab=Messages`)}
              className="card-sm flex items-center gap-4 cursor-pointer hover:border-primary-500/30 transition-all duration-200">
              <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center flex-shrink-0">
                <MessageSquare className="w-5 h-5 text-primary-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dark-200 truncate">{c.title}</p>
                <p className="text-xs text-dark-500 font-mono">{c.caseNumber}</p>
              </div>
              <span className="text-xs text-dark-500">{formatDateTime(c.updatedAt)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
