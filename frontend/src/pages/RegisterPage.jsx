import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Globe, Eye, EyeOff, ChevronRight, ChevronLeft, Check } from 'lucide-react'

const ORG_TYPES = ['IMPORTER','EXPORTER','MANUFACTURER','LOGISTICS_PROVIDER',
  'FREIGHT_FORWARDER','CUSTOMS_BROKER','DISTRIBUTOR','RETAILER',
  'FINANCIAL_INSTITUTION','INSURANCE_PROVIDER','GOVERNMENT_REGULATORY','OTHER']

const ROLES = ['IMPORTER','EXPORTER','LOGISTICS_PROVIDER','MEDIATOR']

const STEPS = ['Account Info', 'Organization', 'Review']

export default function RegisterPage() {
  const [step, setStep] = useState(0)
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', phone: '', country: '',
    role: 'IMPORTER',
    organizationName: '', organizationType: 'IMPORTER',
    registrationNumber: '', taxNumber: '', address: '', website: '', industry: ''
  })
  const { register } = useAuth()
  const navigate = useNavigate()

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleSubmit = async () => {
    setLoading(true)
    const result = await register(form)
    if (result.success) {
      toast.success('Account created! Welcome to GlobalTrade Resolve 🎉')
      navigate('/dashboard')
    } else {
      toast.error(result.error)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Globe className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white">GlobalTrade Resolve</span>
        </div>

        <div className="card">
          <h1 className="text-xl font-bold text-white mb-1">Create Account</h1>
          <p className="text-dark-400 text-sm mb-6">Join the global trade dispute resolution platform</p>

          {/* Step Indicator */}
          <div className="flex items-center gap-2 mb-8">
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-2 ${i <= step ? 'text-primary-400' : 'text-dark-500'}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
                    ${i < step ? 'bg-primary-600 text-white' :
                      i === step ? 'bg-primary-500/20 border border-primary-500 text-primary-400' :
                      'bg-dark-700 text-dark-500'}`}>
                    {i < step ? <Check className="w-3 h-3" /> : i + 1}
                  </div>
                  <span className="text-xs font-medium hidden sm:block">{s}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-px ${i < step ? 'bg-primary-600' : 'bg-dark-700'}`} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Step 0 — Account Info */}
          {step === 0 && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="input-label">Full Name *</label>
                  <input type="text" required value={form.fullName}
                    onChange={e => set('fullName', e.target.value)}
                    placeholder="John Smith" className="input-field" />
                </div>
                <div className="col-span-2">
                  <label className="input-label">Email Address *</label>
                  <input type="email" required value={form.email}
                    onChange={e => set('email', e.target.value)}
                    placeholder="you@company.com" className="input-field" />
                </div>
                <div>
                  <label className="input-label">Password *</label>
                  <div className="relative">
                    <input type={showPwd ? 'text' : 'password'} required value={form.password}
                      onChange={e => set('password', e.target.value)}
                      placeholder="Min 8 characters" className="input-field pr-10" />
                    <button type="button" onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500">
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="input-label">Role *</label>
                  <select value={form.role} onChange={e => set('role', e.target.value)} className="select-field">
                    {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="input-label">Phone</label>
                  <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                    placeholder="+1 234 567 8900" className="input-field" />
                </div>
                <div>
                  <label className="input-label">Country *</label>
                  <input type="text" required value={form.country}
                    onChange={e => set('country', e.target.value)}
                    placeholder="India" className="input-field" />
                </div>
              </div>
              <button onClick={() => setStep(1)} disabled={!form.fullName || !form.email || !form.password || !form.country}
                className="btn-primary w-full justify-center mt-2">
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Step 1 — Organization */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="input-label">Organization Name</label>
                  <input type="text" value={form.organizationName}
                    onChange={e => set('organizationName', e.target.value)}
                    placeholder="ABC Imports Pvt Ltd" className="input-field" />
                </div>
                <div>
                  <label className="input-label">Organization Type</label>
                  <select value={form.organizationType}
                    onChange={e => set('organizationType', e.target.value)} className="select-field">
                    {ORG_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="input-label">Industry</label>
                  <input type="text" value={form.industry}
                    onChange={e => set('industry', e.target.value)}
                    placeholder="Electronics, Textile..." className="input-field" />
                </div>
                <div>
                  <label className="input-label">Registration Number</label>
                  <input type="text" value={form.registrationNumber}
                    onChange={e => set('registrationNumber', e.target.value)}
                    placeholder="CIN/GSTIN" className="input-field" />
                </div>
                <div>
                  <label className="input-label">Tax/GST/VAT Number</label>
                  <input type="text" value={form.taxNumber}
                    onChange={e => set('taxNumber', e.target.value)}
                    placeholder="Tax ID" className="input-field" />
                </div>
                <div className="col-span-2">
                  <label className="input-label">Business Address</label>
                  <input type="text" value={form.address}
                    onChange={e => set('address', e.target.value)}
                    placeholder="123 Trade Street, City" className="input-field" />
                </div>
                <div className="col-span-2">
                  <label className="input-label">Website</label>
                  <input type="url" value={form.website}
                    onChange={e => set('website', e.target.value)}
                    placeholder="https://yourcompany.com" className="input-field" />
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(0)} className="btn-secondary flex-1 justify-center">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button onClick={() => setStep(2)} className="btn-primary flex-1 justify-center">
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2 — Review */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 bg-dark-800 rounded-lg border border-dark-600 space-y-2">
                <h3 className="font-medium text-dark-200 mb-3">Review Your Details</h3>
                {[
                  ['Full Name', form.fullName],
                  ['Email', form.email],
                  ['Role', form.role.replace('_', ' ')],
                  ['Country', form.country],
                  ['Organization', form.organizationName || 'None'],
                  ['Org Type', form.organizationType?.replace(/_/g, ' ')],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-dark-400">{label}</span>
                    <span className="text-dark-200 font-medium">{value}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2 p-3 bg-primary-500/10 rounded-lg border border-primary-500/20">
                <input type="checkbox" id="terms" className="mt-0.5 accent-primary-500" required />
                <label htmlFor="terms" className="text-xs text-dark-400">
                  I agree to the <span className="text-primary-400 cursor-pointer">Terms of Service</span> and{' '}
                  <span className="text-primary-400 cursor-pointer">Privacy Policy</span>
                </label>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-secondary flex-1 justify-center">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1 justify-center">
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Creating...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Check className="w-4 h-4" /> Create Account
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-xs text-dark-500 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
