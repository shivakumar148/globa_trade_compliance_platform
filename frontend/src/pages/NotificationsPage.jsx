import React, { useState, useEffect } from 'react'
import { aiAPI } from '../api'
import { formatDateTime, timeAgo } from '../utils'
import { Bell, Check, CheckCheck, Info, AlertTriangle, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

export default function NotificationsPage() {
  const [data, setData] = useState({ notifications: [], unreadCount: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    aiAPI.getNotifications().then(res => setData(res.data))
      .catch(() => {
        // Demo fallback
        setData({
          unreadCount: 3,
          notifications: [
            { id: 1, title: 'Complaint Status Updated', message: 'Your complaint GTR-2026-IN-000124 has been moved to Investigation.', type: 'STATUS_CHANGE', isRead: false, createdAt: new Date().toISOString(), relatedCaseNumber: 'GTR-2026-IN-000124' },
            { id: 2, title: 'New Message Received', message: 'Mediator Rajesh Kumar sent a message on case GTR-2026-DE-000125.', type: 'MESSAGE', isRead: false, createdAt: new Date(Date.now() - 3600000).toISOString(), relatedCaseNumber: 'GTR-2026-DE-000125' },
            { id: 3, title: 'SLA Warning', message: 'Case GTR-2026-SG-000126 is due for resolution in 6 hours.', type: 'SLA_WARNING', isRead: false, createdAt: new Date(Date.now() - 7200000).toISOString(), relatedCaseNumber: 'GTR-2026-SG-000126' },
            { id: 4, title: 'Document Verified', message: 'Your uploaded invoice has been verified by the platform team.', type: 'DOCUMENT', isRead: true, createdAt: new Date(Date.now() - 86400000).toISOString(), relatedCaseNumber: 'GTR-2026-IN-000124' },
          ]
        })
      }).finally(() => setLoading(false))
  }, [])

  const markAllRead = async () => {
    await aiAPI.markNotificationsRead()
    setData(prev => ({
      ...prev,
      unreadCount: 0,
      notifications: prev.notifications.map(n => ({ ...n, isRead: true }))
    }))
    toast.success('All notifications marked as read')
  }

  const typeIcon = (type) => {
    switch (type) {
      case 'STATUS_CHANGE': return <Zap className="w-4 h-4 text-primary-400" />
      case 'MESSAGE': return <Bell className="w-4 h-4 text-blue-400" />
      case 'SLA_WARNING': return <AlertTriangle className="w-4 h-4 text-yellow-400" />
      default: return <Info className="w-4 h-4 text-dark-400" />
    }
  }

  const typeBg = (type) => {
    switch (type) {
      case 'STATUS_CHANGE': return 'bg-primary-500/10'
      case 'MESSAGE': return 'bg-blue-500/10'
      case 'SLA_WARNING': return 'bg-yellow-500/10'
      default: return 'bg-dark-800'
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bell className="w-6 h-6" />
            Notifications
          </h1>
          <p className="text-dark-400 text-sm mt-1">
            {data.unreadCount > 0 ? `${data.unreadCount} unread notifications` : 'All caught up!'}
          </p>
        </div>
        {data.unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-secondary text-sm">
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </button>
        )}
      </div>

      <div className="space-y-2">
        {(data.notifications || []).length === 0 ? (
          <div className="card text-center py-12">
            <Bell className="w-12 h-12 text-dark-600 mx-auto mb-3" />
            <p className="text-dark-400">No notifications yet</p>
          </div>
        ) : (
          data.notifications.map(n => (
            <div key={n.id} className={`card-sm flex items-start gap-3 transition-all duration-200
              ${!n.isRead ? 'border-l-2 border-l-primary-500' : 'opacity-70'}`}>
              <div className={`w-9 h-9 rounded-lg ${typeBg(n.type)} flex items-center justify-center flex-shrink-0`}>
                {typeIcon(n.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-medium ${!n.isRead ? 'text-dark-100' : 'text-dark-300'}`}>
                    {n.title}
                  </p>
                  {!n.isRead && <div className="w-2 h-2 bg-primary-400 rounded-full flex-shrink-0 mt-1" />}
                </div>
                <p className="text-xs text-dark-400 mt-0.5">{n.message}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-dark-600">{timeAgo(n.createdAt)}</span>
                  {n.relatedCaseNumber && (
                    <a href={`/complaints`} className="text-xs text-primary-400 hover:underline">
                      {n.relatedCaseNumber}
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
