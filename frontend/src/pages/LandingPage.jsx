import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Globe, Shield, Zap, BarChart3, FileText, Users, ArrowRight, Check, Star } from 'lucide-react'

const FEATURES = [
  { icon: FileText, title: 'Smart Complaint Filing', desc: 'Multi-step wizard with AI-powered classification and risk assessment.' },
  { icon: Zap, title: 'AI-Powered Analysis', desc: 'Gemini AI classifies complaints, detects fraud patterns, and suggests resolutions.' },
  { icon: BarChart3, title: 'Real-Time Analytics', desc: 'Live dashboards showing trends, SLA compliance, and resolution rates.' },
  { icon: Shield, title: 'Secure & Auditable', desc: 'Full audit trail, JWT authentication, and role-based access control.' },
  { icon: Users, title: 'Multi-Party Collaboration', desc: 'Structured communication between importers, exporters, mediators.' },
  { icon: Globe, title: 'Global Coverage', desc: 'Support for all major trade corridors, currencies, and incoterms.' },
]

const STATS = [
  { value: '10,000+', label: 'Cases Resolved' },
  { value: '150+', label: 'Countries Supported' },
  { value: '94%', label: 'Resolution Rate' },
  { value: '<24h', label: 'Avg Response Time' },
]

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-dark-950 text-dark-100">
      {/* Navbar */}
      <nav className="border-b border-dark-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-purple-600 rounded-xl flex items-center justify-center">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white">GlobalTrade <span className="text-primary-400">Resolve</span></span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/track')} className="text-sm text-dark-400 hover:text-dark-200 transition-colors">
            Track Case
          </button>
          <button onClick={() => navigate('/login')} className="btn-secondary text-sm">Sign In</button>
          <button onClick={() => navigate('/register')} className="btn-primary text-sm">Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-24 text-center">
        <div className="absolute inset-0 hero-gradient" />
        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm font-medium mb-8">
            <Zap className="w-3.5 h-3.5" />
            Powered by Google Gemini AI
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Resolve Global Trade<br />
            <span className="gradient-text">Disputes Faster</span>
          </h1>
          <p className="text-xl text-dark-400 mb-10 max-w-2xl mx-auto">
            The centralized platform for filing, tracking, and resolving international trade complaints.
            Trusted by importers, exporters, logistics companies, and trade mediators worldwide.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => navigate('/register')} className="btn-primary text-base px-8 py-3">
              Start for Free <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => navigate('/track')} className="btn-secondary text-base px-8 py-3">
              Track a Case
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-dark-800 py-12 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {STATS.map(({ value, label }) => (
            <div key={label}>
              <p className="text-3xl font-bold gradient-text mb-1">{value}</p>
              <p className="text-dark-500 text-sm">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-3">Everything You Need</h2>
          <p className="text-dark-400 text-center mb-12">A complete end-to-end dispute resolution platform</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card hover:border-primary-500/30 transition-all duration-300 group">
                <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary-500/20 transition-colors">
                  <Icon className="w-5 h-5 text-primary-400" />
                </div>
                <h3 className="font-semibold text-dark-100 mb-2">{title}</h3>
                <p className="text-dark-400 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="card border-primary-500/20 bg-gradient-to-br from-primary-500/5 to-purple-500/5">
            <h2 className="text-2xl font-bold text-white mb-3">Ready to Resolve Your Trade Dispute?</h2>
            <p className="text-dark-400 mb-6">Join thousands of trade professionals using GlobalTrade Resolve</p>
            <button onClick={() => navigate('/register')} className="btn-primary text-base px-8 py-3">
              Create Free Account <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-800 py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-7 h-7 bg-gradient-to-br from-primary-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Globe className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white">GlobalTrade Resolve</span>
        </div>
        <p className="text-dark-600 text-sm">
          © 2026 GlobalTrade Resolve · International Trade Dispute Resolution Platform
        </p>
      </footer>
    </div>
  )
}
