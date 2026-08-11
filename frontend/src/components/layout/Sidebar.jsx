import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, FileText, PlusCircle, MessageSquare, BarChart3,
  Bell, Settings, LogOut, Shield, Globe, Bot, User,
  ChevronRight, Zap
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard',       icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/complaints',      icon: FileText,         label: 'My Complaints' },
  { to: '/complaints/new',  icon: PlusCircle,       label: 'Create Complaint', highlight: true },
  { to: '/messages',        icon: MessageSquare,    label: 'Messages' },
  { to: '/analytics',       icon: BarChart3,        label: 'Analytics' },
  { to: '/assistant',       icon: Bot,              label: 'AI Assistant' },
  { to: '/notifications',   icon: Bell,             label: 'Notifications' },
  { to: '/profile',         icon: User,             label: 'Profile' },
]

export default function Sidebar({ open, onClose }) {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  if (!open) return null

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-dark-900 border-r border-dark-700 flex flex-col z-30">
      {/* Logo */}
      <div className="p-5 border-b border-dark-700">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-sm leading-tight block">GlobalTrade</span>
            <span className="text-primary-400 text-xs font-semibold">Resolve</span>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="px-4 py-3 border-b border-dark-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-dark-100 text-sm font-medium truncate">{user?.fullName}</p>
            <p className="text-dark-400 text-xs truncate">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV_ITEMS.map(({ to, icon: Icon, label, highlight }) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            isActive ? 'sidebar-link-active block' : 'sidebar-link block'
          }>
            {({ isActive }) => (
              <span className="flex items-center gap-3">
                <Icon className={`w-4 h-4 flex-shrink-0 ${highlight && !isActive ? 'text-primary-400' : ''}`} />
                <span className="flex-1">{label}</span>
                {highlight && !isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-pulse" />
                )}
              </span>
            )}
          </NavLink>
        ))}

        {/* Admin Section */}
        {isAdmin() && (
          <>
            <div className="pt-3 pb-1 px-3">
              <p className="text-xs text-dark-500 font-semibold uppercase tracking-wider">Administration</p>
            </div>
            <NavLink to="/admin" className={({ isActive }) =>
              isActive ? 'sidebar-link-active block' : 'sidebar-link block'
            }>
              <span className="flex items-center gap-3">
                <Shield className="w-4 h-4 flex-shrink-0 text-purple-400" />
                <span>Admin Panel</span>
              </span>
            </NavLink>
          </>
        )}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-dark-700 space-y-1">
        <div className="px-3 py-2 rounded-lg bg-primary-500/10 border border-primary-500/20 mb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-primary-400" />
            <span className="text-xs text-primary-400 font-medium">AI Features Active</span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
