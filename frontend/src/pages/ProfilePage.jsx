import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../api'
import toast from 'react-hot-toast'
import { User, Mail, Phone, Globe, Building2, Save, Shield } from 'lucide-react'

export default function ProfilePage() {
  const { user } = useAuth()
  const [saving, setSaving] = useState(false)

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-white">My Profile</h1>

      {/* Avatar */}
      <div className="card flex items-center gap-4">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-600 to-purple-600 flex items-center justify-center text-3xl font-bold text-white flex-shrink-0">
          {user?.fullName?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{user?.fullName}</h2>
          <p className="text-dark-400 text-sm">{user?.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="badge badge-blue">{user?.role?.replace('_', ' ')}</span>
            {user?.emailVerified && <span className="badge badge-green">✓ Verified</span>}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="card space-y-4">
        <h3 className="font-semibold text-dark-100">Account Information</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Full Name', value: user?.fullName, icon: User },
            { label: 'Email', value: user?.email, icon: Mail },
            { label: 'Country', value: user?.country || '—', icon: Globe },
            { label: 'Organization', value: user?.organizationName || 'Independent', icon: Building2 },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="p-3 bg-dark-800 rounded-lg">
              <div className="flex items-center gap-1.5 mb-1">
                <Icon className="w-3.5 h-3.5 text-dark-500" />
                <span className="text-xs text-dark-500">{label}</span>
              </div>
              <p className="text-sm font-medium text-dark-200">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Security */}
      <div className="card">
        <h3 className="font-semibold text-dark-100 mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-purple-400" /> Security
        </h3>
        <div className="space-y-2 text-sm text-dark-400">
          <p>• Two-factor authentication: <span className="text-yellow-400">Not enabled</span></p>
          <p>• Last login: <span className="text-dark-200">{user?.lastLogin || 'This session'}</span></p>
          <p>• Account status: <span className="text-emerald-400">Active</span></p>
        </div>
      </div>
    </div>
  )
}
