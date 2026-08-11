import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Globe, Eye, EyeOff, Lock, Mail, ArrowRight, Shield } from 'lucide-react'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const result = await login(form.email, form.password)
    if (result.success) {
      toast.success('Welcome back! 🎉')
      navigate('/dashboard')
    } else {
      toast.error(result.error)
    }
    setLoading(false)
  }

  const demoLogin = async (email, password) => {
    setForm({ email, password })
    setLoading(true)
    const result = await login(email, password)
    if (result.success) {
      toast.success(`Logged in as ${email}`)
      navigate('/dashboard')
    } else {
      toast.error(result.error)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-dark-950 flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-dark-900 to-dark-950 relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0 hero-gradient" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">GlobalTrade <span className="text-primary-400">Resolve</span></span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
            Resolve Global Trade<br />
            <span className="gradient-text">Disputes Faster</span>
          </h2>
          <p className="text-dark-400 text-lg mb-12">
            The centralized platform for filing, tracking, and resolving international trade complaints.
          </p>
          {[
            { icon: Shield, text: 'Role-based secure access' },
            { icon: Globe, text: 'Multi-country trade support' },
            { icon: Lock, text: 'Enterprise-grade security' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-primary-500/20 rounded-lg flex items-center justify-center">
                <Icon className="w-4 h-4 text-primary-400" />
              </div>
              <span className="text-dark-300 text-sm">{text}</span>
            </div>
          ))}
        </div>
        <p className="relative z-10 text-dark-600 text-xs">
          © 2026 GlobalTrade Resolve. All rights reserved.
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Globe className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">GlobalTrade Resolve</span>
          </div>

          <h1 className="text-2xl font-bold text-white mb-1">Sign in</h1>
          <p className="text-dark-400 text-sm mb-8">Welcome back! Enter your credentials to continue.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="input-label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                <input
                  type="email" required
                  value={form.email}
                  onChange={(e) => setForm({...form, email: e.target.value})}
                  placeholder="you@company.com"
                  className="input-field pl-10"
                />
              </div>
            </div>
            <div>
              <label className="input-label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
                <input
                  type={showPassword ? 'text' : 'password'} required
                  value={form.password}
                  onChange={(e) => setForm({...form, password: e.target.value})}
                  placeholder="••••••••"
                  className="input-field pl-10 pr-10"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full justify-center py-3 text-base mt-6">
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">Sign In <ArrowRight className="w-4 h-4" /></span>
              )}
            </button>
          </form>

          {/* Demo Accounts */}
          <div className="mt-6 p-4 bg-dark-800 rounded-xl border border-dark-700">
            <p className="text-xs text-dark-400 font-semibold mb-3 uppercase tracking-wider">Quick Demo Login</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: '🛡️ Admin', email: 'admin@globaltrade.com', pwd: 'Admin@123' },
                { label: '📦 Importer', email: 'amit@abcimports.com', pwd: 'User@123' },
                { label: '🏭 Exporter', email: 'priya@globaltech.com', pwd: 'User@123' },
                { label: '⚖️ Mediator', email: 'mediator@globaltrade.com', pwd: 'Mediator@123' },
              ].map(({ label, email, pwd }) => (
                <button key={email} onClick={() => demoLogin(email, pwd)}
                  disabled={loading}
                  className="text-left px-3 py-2 bg-dark-700 hover:bg-dark-600 rounded-lg transition-colors">
                  <span className="text-xs font-medium text-dark-200 block">{label}</span>
                  <span className="text-xs text-dark-500 truncate block">{email}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-sm text-dark-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
