import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { complaintsAPI, aiAPI } from '../api'
import toast from 'react-hot-toast'
import { ChevronRight, ChevronLeft, Check, Zap, AlertCircle } from 'lucide-react'

const STEPS = [
  'Basic Info', 'Parties', 'Trade Details', 'Complaint Type', 'Evidence Notes', 'Resolution'
]

const CATEGORIES = [
  'PAYMENT_DISPUTE','PRODUCT_QUALITY','SHIPMENT_LOGISTICS','CONTRACT_VIOLATION',
  'DOCUMENTATION_ERROR','CUSTOMS_ISSUE','FRAUD','INTELLECTUAL_PROPERTY',
  'REGULATORY_COMPLIANCE','INSURANCE_CLAIM','OTHER'
]

const RESOLUTIONS = [
  'REFUND','REPLACEMENT','PAYMENT','COMPENSATION','PRODUCT_EXCHANGE',
  'DELIVERY_COMPLETION','CONTRACT_CORRECTION','INVESTIGATION','OTHER'
]

const CURRENCIES = ['USD','EUR','INR','GBP','AED','JPY','CNY','SGD']

export default function CreateComplaint() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [form, setForm] = useState({
    // Step 1
    title: '', description: '', category: 'PAYMENT_DISPUTE', subcategory: '',
    severity: 'MEDIUM', incidentDate: '', expectedResolutionDate: '',
    // Step 2
    respondentName: '', respondentEmail: '', respondentOrg: '', respondentCountry: '',
    // Step 3
    tradeType: 'IMPORT', productName: '', productCategory: '',
    quantity: '', contractNumber: '', purchaseOrderNumber: '',
    invoiceNumber: '', shipmentNumber: '', trackingNumber: '',
    shippingCompany: '', portOfOrigin: '', destinationPort: '',
    countryOfOrigin: '', destinationCountry: '', currency: 'USD',
    transactionValue: '', disputedValue: '',
    // Step 5
    evidenceNotes: '',
    // Step 6
    requestedResolution: 'REFUND',
  })

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const classifyWithAI = async () => {
    if (!form.title || !form.description) {
      toast.error('Please fill title and description first')
      return
    }
    setAiLoading(true)
    try {
      const res = await aiAPI.classify({
        title: form.title, description: form.description, category: form.category
      })
      setAiResult(res.data)
      if (res.data.severity) set('severity', res.data.severity)
      if (res.data.classification) set('category', res.data.classification)
      toast.success('AI Classification complete!')
    } catch {
      toast.error('AI classification failed')
    } finally {
      setAiLoading(false)
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const res = await complaintsAPI.create(form)
      toast.success(`Complaint ${res.data.caseNumber} filed successfully!`)
      navigate(`/complaints/${res.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit complaint')
    } finally {
      setLoading(false)
    }
  }

  const canNext = () => {
    if (step === 0) return form.title && form.description && form.category
    if (step === 1) return true
    if (step === 2) return form.countryOfOrigin && form.destinationCountry
    return true
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">File a Trade Complaint</h1>
        <p className="text-dark-400 text-sm mt-1">
          Complete all steps to submit your complaint. AI will classify and assess risk automatically.
        </p>
      </div>

      {/* Step Indicator */}
      <div className="card p-4">
        <div className="flex items-center gap-1">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-1.5 cursor-pointer ${i <= step ? 'text-primary-400' : 'text-dark-500'}`}
                onClick={() => i < step && setStep(i)}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all
                  ${i < step ? 'bg-primary-600 text-white' :
                    i === step ? 'bg-primary-500/20 border-2 border-primary-500 text-primary-400' :
                    'bg-dark-800 border border-dark-600 text-dark-500'}`}>
                  {i < step ? <Check className="w-3 h-3" /> : i + 1}
                </div>
                <span className="text-xs font-medium hidden md:block">{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-px mx-1 ${i < step ? 'bg-primary-600' : 'bg-dark-700'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-dark-500">
          <span>Step {step + 1} of {STEPS.length}</span>
          <span>{Math.round((step / (STEPS.length - 1)) * 100)}% complete</span>
        </div>
        <div className="h-1 bg-dark-800 rounded-full mt-2 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary-600 to-purple-600 rounded-full transition-all duration-500"
            style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
        </div>
      </div>

      {/* Form Card */}
      <div className="card">
        {/* Step 0: Basic Info */}
        {step === 0 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold text-white mb-4">📋 Complaint Information</h2>
            <div>
              <label className="input-label">Complaint Title *</label>
              <input type="text" required value={form.title}
                onChange={e => set('title', e.target.value)}
                placeholder="e.g., Non-payment of invoice INV-2026-001"
                className="input-field" />
            </div>
            <div>
              <label className="input-label">Detailed Description *</label>
              <textarea rows={4} value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="Describe the trade dispute in detail — what happened, when, and what you expect..."
                className="input-field resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">Category *</label>
                <select value={form.category} onChange={e => set('category', e.target.value)}
                  className="select-field">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.replace(/_/g,' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="input-label">Severity</label>
                <select value={form.severity} onChange={e => set('severity', e.target.value)}
                  className="select-field">
                  {['LOW','MEDIUM','HIGH','CRITICAL'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="input-label">Incident Date</label>
                <input type="date" value={form.incidentDate}
                  onChange={e => set('incidentDate', e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="input-label">Expected Resolution By</label>
                <input type="date" value={form.expectedResolutionDate}
                  onChange={e => set('expectedResolutionDate', e.target.value)} className="input-field" />
              </div>
            </div>

            {/* AI Classify Button */}
            <button onClick={classifyWithAI} disabled={aiLoading}
              className="btn-secondary w-full justify-center border-primary-500/30 text-primary-400 hover:bg-primary-500/10">
              {aiLoading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
                  AI Classifying...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Zap className="w-4 h-4" /> Auto-Classify with AI
                </span>
              )}
            </button>

            {/* AI Result */}
            {aiResult && (
              <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl animate-fade-in">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-purple-400" />
                  <span className="text-purple-400 font-semibold text-sm">AI Analysis Results</span>
                  <span className="badge badge-purple ml-auto">AI Generated • Human Review Required</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-dark-400">Classification:</span>
                    <span className="ml-2 text-purple-300 font-medium">{aiResult.classification?.replace(/_/g,' ')}</span>
                  </div>
                  <div>
                    <span className="text-dark-400">Confidence:</span>
                    <span className="ml-2 text-emerald-400 font-medium">{Math.round((aiResult.confidence || 0) * 100)}%</span>
                  </div>
                  <div>
                    <span className="text-dark-400">Suggested Severity:</span>
                    <span className="ml-2 text-yellow-400 font-medium">{aiResult.severity}</span>
                  </div>
                  <div>
                    <span className="text-dark-400">Risk Score:</span>
                    <span className={`ml-2 font-medium ${aiResult.riskScore >= 70 ? 'text-red-400' : aiResult.riskScore >= 40 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                      {aiResult.riskScore}/100
                    </span>
                  </div>
                </div>
                {aiResult.summary && (
                  <p className="text-xs text-dark-400 mt-3 italic">"{aiResult.summary}"</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 1: Parties */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold text-white mb-4">👥 Involved Parties</h2>
            <div className="p-3 bg-dark-800 rounded-lg border border-dark-600">
              <p className="text-xs text-dark-400 font-medium mb-1">COMPLAINANT (You)</p>
              <p className="text-sm text-dark-200">Your account and organization details will be used automatically.</p>
            </div>
            <div>
              <p className="text-sm font-medium text-dark-300 mb-3">Respondent Details</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Respondent Name</label>
                  <input type="text" value={form.respondentName}
                    onChange={e => set('respondentName', e.target.value)}
                    placeholder="Contact person" className="input-field" />
                </div>
                <div>
                  <label className="input-label">Respondent Email</label>
                  <input type="email" value={form.respondentEmail}
                    onChange={e => set('respondentEmail', e.target.value)}
                    placeholder="respondent@company.com" className="input-field" />
                </div>
                <div>
                  <label className="input-label">Organization Name</label>
                  <input type="text" value={form.respondentOrg}
                    onChange={e => set('respondentOrg', e.target.value)}
                    placeholder="Company name" className="input-field" />
                </div>
                <div>
                  <label className="input-label">Country</label>
                  <input type="text" value={form.respondentCountry}
                    onChange={e => set('respondentCountry', e.target.value)}
                    placeholder="Germany" className="input-field" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Trade Details */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold text-white mb-4">📦 Trade Transaction Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="input-label">Trade Type</label>
                <select value={form.tradeType} onChange={e => set('tradeType', e.target.value)} className="select-field">
                  <option value="IMPORT">Import</option>
                  <option value="EXPORT">Export</option>
                  <option value="RE_EXPORT">Re-Export</option>
                  <option value="TRANSIT">Transit</option>
                </select>
              </div>
              <div>
                <label className="input-label">Product / Service</label>
                <input type="text" value={form.productName}
                  onChange={e => set('productName', e.target.value)}
                  placeholder="Electronic components" className="input-field" />
              </div>
              <div>
                <label className="input-label">Invoice Number</label>
                <input type="text" value={form.invoiceNumber}
                  onChange={e => set('invoiceNumber', e.target.value)}
                  placeholder="INV-2026-001" className="input-field" />
              </div>
              <div>
                <label className="input-label">Contract Number</label>
                <input type="text" value={form.contractNumber}
                  onChange={e => set('contractNumber', e.target.value)}
                  placeholder="GTR-IND-2026-001" className="input-field" />
              </div>
              <div>
                <label className="input-label">Tracking Number</label>
                <input type="text" value={form.trackingNumber}
                  onChange={e => set('trackingNumber', e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="input-label">Shipping Company</label>
                <input type="text" value={form.shippingCompany}
                  onChange={e => set('shippingCompany', e.target.value)}
                  placeholder="Maersk, DHL..." className="input-field" />
              </div>
              <div>
                <label className="input-label">Country of Origin *</label>
                <input type="text" required value={form.countryOfOrigin}
                  onChange={e => set('countryOfOrigin', e.target.value)}
                  placeholder="India" className="input-field" />
              </div>
              <div>
                <label className="input-label">Destination Country *</label>
                <input type="text" required value={form.destinationCountry}
                  onChange={e => set('destinationCountry', e.target.value)}
                  placeholder="Germany" className="input-field" />
              </div>
              <div>
                <label className="input-label">Currency</label>
                <select value={form.currency} onChange={e => set('currency', e.target.value)} className="select-field">
                  {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="input-label">Transaction Value</label>
                <input type="number" value={form.transactionValue}
                  onChange={e => set('transactionValue', e.target.value)}
                  placeholder="25000" className="input-field" />
              </div>
              <div className="col-span-2">
                <label className="input-label">Disputed Value</label>
                <input type="number" value={form.disputedValue}
                  onChange={e => set('disputedValue', e.target.value)}
                  placeholder="18500" className="input-field" />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Complaint Type */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold text-white mb-4">⚠️ Issue Type Selection</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'PAYMENT_DISPUTE', label: '💰 Payment Issue', desc: 'Non-payment, delayed payment, refund' },
                { key: 'PRODUCT_QUALITY', label: '📦 Product Issue', desc: 'Damaged, wrong, quality mismatch' },
                { key: 'SHIPMENT_LOGISTICS', label: '🚢 Shipping Issue', desc: 'Delay, lost, damaged in transit' },
                { key: 'CONTRACT_VIOLATION', label: '📄 Contract Issue', desc: 'Breach, non-compliance, fraud' },
                { key: 'CUSTOMS_ISSUE', label: '🛃 Customs Issue', desc: 'Clearance, tariff, compliance' },
                { key: 'DOCUMENTATION_ERROR', label: '📋 Documentation', desc: 'Wrong documents, HS codes' },
                { key: 'FRAUD', label: '⚠️ Fraud / Scam', desc: 'Fake products, identity fraud' },
                { key: 'OTHER', label: '🔘 Other', desc: 'Not listed above' },
              ].map(({ key, label, desc }) => (
                <button key={key} onClick={() => set('category', key)}
                  className={`p-3 text-left rounded-xl border transition-all duration-200
                    ${form.category === key
                      ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                      : 'border-dark-600 hover:border-dark-500 text-dark-300 hover:text-dark-200'}`}>
                  <span className="font-medium text-sm block">{label}</span>
                  <span className="text-xs text-dark-500 block mt-0.5">{desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Evidence Notes */}
        {step === 4 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold text-white mb-4">📎 Evidence & Documents</h2>
            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-300">
                  <p className="font-medium mb-1">Document Upload Available After Submission</p>
                  <p className="text-xs text-blue-400">
                    After your complaint is filed, you can upload supporting documents in the Evidence tab.
                    Supported formats: PDF, Images, Videos, Office documents (max 50MB each).
                  </p>
                </div>
              </div>
            </div>
            <div>
              <label className="input-label">Evidence Summary / Notes</label>
              <textarea rows={5} value={form.evidenceNotes}
                onChange={e => set('evidenceNotes', e.target.value)}
                placeholder="List the evidence you have ready to upload:&#10;• Invoice INV-2026-001 (PDF)&#10;• Contract signed copy (PDF)&#10;• Payment transfer receipt (PDF)&#10;• Product photographs showing damage (JPG)"
                className="input-field resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {['Invoice', 'Contract/PO', 'Bill of Lading', 'Payment Proof',
                'Product Photos', 'Emails/Chat', 'Delivery Receipt', 'Other'].map(doc => (
                <label key={doc} className="flex items-center gap-2 p-2 rounded-lg hover:bg-dark-800 cursor-pointer">
                  <input type="checkbox" className="accent-primary-500" />
                  <span className="text-sm text-dark-300">{doc}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Step 5: Resolution */}
        {step === 5 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-lg font-semibold text-white mb-4">✅ Requested Resolution</h2>
            <p className="text-sm text-dark-400">Select your preferred resolution outcome:</p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'REFUND', label: '💸 Refund', desc: 'Full or partial refund' },
                { key: 'REPLACEMENT', label: '🔄 Replacement', desc: 'Replace goods/services' },
                { key: 'PAYMENT', label: '💳 Payment', desc: 'Receive pending payment' },
                { key: 'COMPENSATION', label: '⚖️ Compensation', desc: 'Monetary damages' },
                { key: 'PRODUCT_EXCHANGE', label: '📦 Exchange', desc: 'Exchange for correct product' },
                { key: 'DELIVERY_COMPLETION', label: '🚢 Delivery', desc: 'Complete the delivery' },
                { key: 'CONTRACT_CORRECTION', label: '📋 Correction', desc: 'Correct contract/docs' },
                { key: 'INVESTIGATION', label: '🔍 Investigation', desc: 'Formal investigation' },
                { key: 'OTHER', label: '🔘 Other', desc: 'Custom resolution' },
              ].map(({ key, label, desc }) => (
                <button key={key} onClick={() => set('requestedResolution', key)}
                  className={`p-3 text-left rounded-xl border transition-all duration-200
                    ${form.requestedResolution === key
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                      : 'border-dark-600 hover:border-dark-500 text-dark-300'}`}>
                  <span className="font-medium text-sm block">{label}</span>
                  <span className="text-xs text-dark-500 block mt-0.5">{desc}</span>
                </button>
              ))}
            </div>

            {/* Summary Preview */}
            <div className="mt-4 p-4 bg-dark-800 rounded-xl border border-dark-600">
              <h3 className="text-sm font-semibold text-dark-200 mb-3">Complaint Summary</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ['Title', form.title],
                  ['Category', form.category?.replace(/_/g,' ')],
                  ['Severity', form.severity],
                  ['Resolution', form.requestedResolution?.replace(/_/g,' ')],
                  ['Origin', form.countryOfOrigin || '—'],
                  ['Destination', form.destinationCountry || '—'],
                  ['Currency', form.currency],
                  ['Disputed', form.disputedValue ? `${form.currency} ${form.disputedValue}` : '—'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span className="text-dark-500">{label}: </span>
                    <span className="text-dark-200 font-medium">{value || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-6 pt-4 border-t border-dark-700">
          {step > 0 && (
            <button onClick={() => setStep(step - 1)} className="btn-secondary">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          )}
          <div className="flex-1" />
          {step < STEPS.length - 1 ? (
            <button onClick={() => setStep(step + 1)} disabled={!canNext()} className="btn-primary">
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary">
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Submitting...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Check className="w-4 h-4" /> Submit Complaint
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
