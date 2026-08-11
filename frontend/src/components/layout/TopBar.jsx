import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu, Search, Bell, ChevronDown } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { aiAPI } from '../../api'

export default function TopBar({ onToggleSidebar }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [unreadCount, setUnreadCount] = useState(0)
  const [showProfile, setShowProfile] = useState(false)

  useEffect(() => {
    aiAPI.getNotifications().then(res => {
      setUnreadCount(res.data.unreadCount || 0)
    }).catch(() => {})
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/complaints?search=${encodeURIComponent(search.trim())}`)
    }
  }

  return (
    <header className="h-16 bg-dark-900 border-b border-dark-700 flex items-center gap-4 px-6 flex-shrink-0">
      {/* Toggle */}
      <button onClick={onToggleSidebar} className="p-1.5 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-dark-200 transition-colors">
        <Menu className="w-5 h-5" />
      </button>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
          <input
            type="text"
            placeholder="Search complaints, case IDs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-dark-800 border border-dark-700 rounded-lg text-sm text-dark-200 placeholder:text-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
          />
        </div>
      </form>

      <div className="flex items-center gap-2 ml-auto">
        {/* Notifications */}
        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 rounded-lg hover:bg-dark-800 text-dark-400 hover:text-dark-200 transition-colors"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-dark-800 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">
                {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
            <span className="text-sm text-dark-200 font-medium hidden sm:block">{user?.fullName?.split(' ')[0]}</span>
            <ChevronDown className="w-4 h-4 text-dark-400" />
          </button>

          {showProfile && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowProfile(false)} />
              <div className="absolute right-0 top-full mt-2 w-52 bg-dark-800 border border-dark-700 rounded-xl shadow-xl z-20 overflow-hidden animate-scale-in">
                <div className="p-3 border-b border-dark-700">
                  <p className="text-sm font-semibold text-dark-100">{user?.fullName}</p>
                  <p className="text-xs text-dark-400">{user?.email}</p>
                  <span className="badge badge-blue mt-1">{user?.role?.replace('_', ' ')}</span>
                </div>
                <div className="p-1">
                  <button onClick={() => { navigate('/profile'); setShowProfile(false) }}
                    className="w-full text-left px-3 py-2 text-sm text-dark-300 hover:bg-dark-700 hover:text-dark-100 rounded-lg transition-colors">
                    My Profile
                  </button>
                  <button onClick={() => { logout(); navigate('/') }}
                    className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
