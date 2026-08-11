import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { complaintsAPI, documentsAPI, messagesAPI } from '../api'
import {
  STATUS_CONFIG, SEVERITY_CONFIG, CATEGORY_LABELS, formatCurrency,
  formatDateTime, getSLAStatus, getRiskBg, timeAgo
} from '../utils'
import {
  FileText, MessageSquare, Clock, Upload, Download, Check, X, ChevronDown,
  Shield, Zap, AlertTriangle, Globe, Calendar, DollarSign, Hash, Send
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useDropzone } from 'react-dropzone'
import { useAuth } from '../context/AuthContext'

const TABS = ['Overview', 'Timeline', 'Documents', 'Messages', 'AI Analysis']

export default function ComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin, isMediator } = useAuth()
  const [complaint, setComplaint] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [documents, setDocuments] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('Overview')
  const [messageText, setMessageText] = useState('')
  const [sending, setSending] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showStatusMenu, setShowStatusMenu] = useState(false)
  const messagesEndRef = useRef(null)

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [c, t, d, m] = await Promise.all([
        complaintsAPI.getById(id),
        complaintsAPI.getTimeline(id),
        documentsAPI.getByComplaint(id),
        messagesAPI.getByComplaint(id),
      ])
      setComplaint(c.data)
      setTimeline(t.data)
      setDocuments(d.data)
      setMessages(m.data)
    } catch {
      toast.error('Failed to load complaint details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [id])

  useEffect(() => {
    if (activeTab === 'Messages') {
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }
  }, [activeTab, messages])

  const sendMessage = async () => {
    if (!messageText.trim()) return
    setSending(true)
    try {
      await messagesAPI.send(id, messageText.trim())
      setMessageText('')
      const m = await messagesAPI.getByComplaint(id)
      setMessages(m.data)
    } catch { toast.error('Failed to send message') }
    finally { setSending(false) }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: async (acceptedFiles) => {
      setUploading(true)
      for (const file of acceptedFiles) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('category', 'OTHER')
        try {
          await documentsAPI.upload(id, formData)
          toast.success(`${file.name} uploaded`)
        } catch { toast.error(`Failed to upload ${file.name}`) }
      }
      const d = await documentsAPI.getByComplaint(id)
      setDocuments(d.data)
      setUploading(false)
    }
  })

  const updateStatus = async (newStatus) => {
    try {
      await complaintsAPI.updateStatus(id, newStatus, '')
      toast.success('Status updated')
      await fetchAll()
    } catch { toast.error('Failed to update status') }
    setShowStatusMenu(false)
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
    </div>
  )

  if (!complaint) return (
    <div className="text-center py-12 text-dark-400">
      Complaint not found. <button onClick={() => navigate('/complaints')} className="text-primary-400">Go back</button>
    </div>
  )

  const statusCfg = STATUS_CONFIG[complaint.status] || {}
  const sevCfg = SEVERITY_CONFIG[complaint.severity] || {}
  const sla = getSLAStatus(complaint.slaDeadline)
  const riskBg = getRiskBg(complaint.riskScore || 0)

  const NEXT_STATUSES = {
    SUBMITTED: ['UNDER_VERIFICATION'],
    UNDER_VERIFICATION: ['VERIFIED', 'REJECTED'],
    VERIFIED: ['RESPONDENT_NOTIFIED'],
    RESPONDENT_NOTIFIED: ['RESPONSE_RECEIVED'],
    RESPONSE_RECEIVED: ['INVESTIGATION', 'NEGOTIATION'],
    INVESTIGATION: ['NEGOTIATION', 'ESCALATED'],
    NEGOTIATION: ['RESOLUTION_PROPOSED', 'ESCALATED'],
    RESOLUTION_PROPOSED: ['ACCEPTED', 'REJECTED'],
    ACCEPTED: ['RESOLVED'],
    ESCALATED: ['INVESTIGATION', 'RESOLVED'],
    RESOLVED: ['CLOSED'],
  }

  const canUpdateStatus = isAdmin() || isMediator()

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <button onClick={() => navigate('/complaints')} className="text-dark-500 hover:text-dark-300 text-sm">
              Complaints
            </button>
            <span className="text-dark-600">/</span>
            <span className="text-dark-400 text-sm font-mono">{complaint.caseNumber}</span>
          </div>
          <h1 className="text-xl font-bold text-white">{complaint.title}</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className={statusCfg.color || 'badge-gray'}>
              <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
              {statusCfg.label}
            </span>
            <span className={sevCfg.color || 'badge-gray'}>{sevCfg.label}</span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${riskBg}`}>
              Risk: {complaint.riskScore}/100
            </span>
            <span className={`text-xs font-medium ${sla.color}`}>{sla.label}</span>
          </div>
        </div>

        {/* Status Update */}
        {canUpdateStatus && NEXT_STATUSES[complaint.status] && (
          <div className="relative">
            <button onClick={() => setShowStatusMenu(!showStatusMenu)}
              className="btn-primary">
              Update Status <ChevronDown className="w-4 h-4" />
            </button>
            {showStatusMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowStatusMenu(false)} />
                <div className="absolute right-0 top-full mt-2 w-52 bg-dark-800 border border-dark-700 rounded-xl shadow-xl z-20 overflow-hidden">
                  {(NEXT_STATUSES[complaint.status] || []).map(s => (
                    <button key={s} onClick={() => updateStatus(s)}
                      className="w-full px-4 py-2.5 text-left text-sm hover:bg-dark-700 text-dark-300 hover:text-dark-100 transition-colors">
                      → {STATUS_CONFIG[s]?.label || s}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Meta Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: DollarSign, label: 'Disputed Value', value: formatCurrency(complaint.disputedValue, complaint.currency), color: 'text-yellow-400' },
          { icon: Globe, label: 'Trade Route', value: `${complaint.countryOfOrigin} → ${complaint.destinationCountry}`, color: 'text-blue-400' },
          { icon: Calendar, label: 'Filed On', value: formatDateTime(complaint.createdAt), color: 'text-dark-300' },
          { icon: Hash, label: 'Invoice', value: complaint.invoiceNumber || 'N/A', color: 'text-dark-300' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card-sm">
            <div className="flex items-center gap-2 mb-1">
              <Icon className={`w-4 h-4 ${color}`} />
              <span className="text-xs text-dark-500">{label}</span>
            </div>
            <p className="text-sm font-medium text-dark-200 truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="border-b border-dark-700">
        <div className="flex gap-1">
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-all duration-200 -mb-px
                ${activeTab === tab
                  ? 'border-primary-500 text-primary-400'
                  : 'border-transparent text-dark-500 hover:text-dark-300'}`}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">
        {/* Overview */}
        {activeTab === 'Overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="card">
                <h3 className="font-semibold text-dark-100 mb-3">Description</h3>
                <p className="text-dark-300 text-sm leading-relaxed">{complaint.description}</p>
              </div>
              <div className="card">
                <h3 className="font-semibold text-dark-100 mb-3">Transaction Details</h3>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                  {[
                    ['Category', CATEGORY_LABELS[complaint.category] || complaint.category],
                    ['Severity', complaint.severity],
                    ['Trade Type', complaint.tradeType || 'IMPORT'],
                    ['Product', complaint.productName || 'N/A'],
                    ['Contract No.', complaint.contractNumber || 'N/A'],
                    ['Shipment No.', complaint.shipmentNumber || 'N/A'],
                    ['Transaction Value', formatCurrency(complaint.transactionValue, complaint.currency)],
                    ['Disputed Value', formatCurrency(complaint.disputedValue, complaint.currency)],
                    ['Requested Resolution', complaint.requestedResolution || 'N/A'],
                    ['SLA Deadline', formatDateTime(complaint.slaDeadline)],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between border-b border-dark-800 pb-2">
                      <span className="text-dark-500">{label}</span>
                      <span className="text-dark-200 font-medium text-right ml-2">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="card">
                <h3 className="font-semibold text-dark-100 mb-3">Parties</h3>
                {[
                  { role: 'Complainant', name: complaint.complainantName, org: complaint.complainantOrg, color: 'bg-blue-500/10 border-blue-500/30' },
                  { role: 'Respondent', name: complaint.respondentName, org: complaint.respondentOrg, color: 'bg-orange-500/10 border-orange-500/30' },
                  complaint.assignedOfficerName && { role: 'Mediator / Officer', name: complaint.assignedOfficerName, org: '', color: 'bg-purple-500/10 border-purple-500/30' },
                ].filter(Boolean).map(({ role, name, org, color }) => (
                  <div key={role} className={`p-3 rounded-lg border mb-2 ${color}`}>
                    <p className="text-xs text-dark-500 mb-0.5">{role}</p>
                    <p className="text-sm font-medium text-dark-200">{name || 'Unknown'}</p>
                    {org && <p className="text-xs text-dark-400">{org}</p>}
                  </div>
                ))}
              </div>
              {/* AI Analysis Summary */}
              {complaint.aiSummary && (
                <div className="card border-purple-500/30">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-purple-400" />
                    <span className="text-purple-400 text-sm font-semibold">AI Analysis</span>
                    <span className="badge badge-purple ml-auto text-xs">AI Generated</span>
                  </div>
                  <p className="text-dark-400 text-xs mb-2">{complaint.aiSummary}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-dark-500">Confidence</span>
                    <span className="text-emerald-400 font-medium">{Math.round((complaint.aiConfidence || 0) * 100)}%</span>
                  </div>
                  <div className="h-1.5 bg-dark-700 rounded-full mt-1 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${(complaint.aiConfidence || 0) * 100}%` }} />
                  </div>
                  <p className="text-xs text-yellow-500 mt-2 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Human review required
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Timeline */}
        {activeTab === 'Timeline' && (
          <div className="card max-w-2xl">
            <h3 className="font-semibold text-dark-100 mb-6">Status History</h3>
            {timeline.length === 0 ? (
              <p className="text-dark-400 text-sm">No history yet.</p>
            ) : (
              <div className="space-y-0">
                {timeline.map((event, i) => (
                  <div key={event.id} className="timeline-step">
                    <div className={`timeline-dot ${
                      i === 0 ? 'bg-primary-500/20 border-2 border-primary-500' : 'bg-dark-700 border-2 border-dark-600'
                    }`}>
                      {i === 0 ? (
                        <div className="w-2 h-2 bg-primary-400 rounded-full" />
                      ) : (
                        <Check className="w-3 h-3 text-dark-400" />
                      )}
                    </div>
                    <div className="pt-0.5">
                      <p className="text-sm font-medium text-dark-200">
                        {event.fromStatus} → <span className="text-primary-400">{event.toStatus}</span>
                      </p>
                      {event.notes && <p className="text-xs text-dark-400 mt-0.5">{event.notes}</p>}
                      <p className="text-xs text-dark-500 mt-1">
                        By {event.changedBy} • {formatDateTime(event.timestamp)}
                        {event.systemGenerated && <span className="ml-2 badge badge-gray text-xs">System</span>}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Documents */}
        {activeTab === 'Documents' && (
          <div className="space-y-4">
            {/* Dropzone */}
            <div {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200
                ${isDragActive ? 'border-primary-500 bg-primary-500/10' : 'border-dark-600 hover:border-dark-500 hover:bg-dark-800/50'}`}>
              <input {...getInputProps()} />
              <Upload className={`w-8 h-8 mx-auto mb-3 ${isDragActive ? 'text-primary-400' : 'text-dark-500'}`} />
              <p className="text-dark-300 text-sm font-medium">
                {isDragActive ? 'Drop files here...' : 'Drag & drop files, or click to select'}
              </p>
              <p className="text-dark-500 text-xs mt-1">PDF, Images, Office docs — Max 50MB</p>
              {uploading && (
                <div className="flex items-center justify-center gap-2 mt-2 text-primary-400 text-sm">
                  <div className="w-4 h-4 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
                  Uploading...
                </div>
              )}
            </div>

            {/* Documents Table */}
            <div className="table-container">
              <table className="table-base">
                <thead className="table-header">
                  <tr>
                    <th className="table-th">File Name</th>
                    <th className="table-th">Type</th>
                    <th className="table-th">Size</th>
                    <th className="table-th">Category</th>
                    <th className="table-th">Status</th>
                    <th className="table-th">Uploaded By</th>
                    <th className="table-th">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-dark-900">
                  {documents.length === 0 ? (
                    <tr><td colSpan={7} className="table-td text-center py-8 text-dark-500">
                      No documents uploaded yet
                    </td></tr>
                  ) : documents.map(doc => (
                    <tr key={doc.id} className="table-row">
                      <td className="table-td">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-dark-500" />
                          <span className="text-sm text-dark-200 max-w-[200px] truncate">{doc.fileName}</span>
                        </div>
                      </td>
                      <td className="table-td text-xs text-dark-400">{doc.fileType?.split('/')[1]?.toUpperCase() || 'FILE'}</td>
                      <td className="table-td text-xs text-dark-400">{(doc.fileSize / 1024).toFixed(1)}KB</td>
                      <td className="table-td"><span className="badge badge-blue text-xs">{doc.category}</span></td>
                      <td className="table-td">
                        <span className={`badge text-xs ${
                          doc.verificationStatus === 'VERIFIED' ? 'badge-green' :
                          doc.verificationStatus === 'REJECTED' ? 'badge-red' : 'badge-yellow'
                        }`}>{doc.verificationStatus}</span>
                      </td>
                      <td className="table-td text-xs text-dark-400">{doc.uploadedBy}</td>
                      <td className="table-td text-xs text-dark-500">{formatDateTime(doc.uploadedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Messages */}
        {activeTab === 'Messages' && (
          <div className="card flex flex-col h-[500px]">
            <h3 className="font-semibold text-dark-100 mb-4 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-primary-400" />
              Secure Case Communication
            </h3>
            <div className="flex-1 overflow-y-auto space-y-3 mb-4">
              {messages.length === 0 ? (
                <div className="text-center py-8 text-dark-500">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2" />
                  <p>No messages yet. Start the conversation.</p>
                </div>
              ) : (
                messages.map(msg => {
                  const isMe = msg.senderEmail === user?.email
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                        <div className="flex items-center gap-2 mb-1">
                          {!isMe && <span className="text-xs text-dark-500">{msg.senderName}</span>}
                          <span className="text-xs text-dark-600">{timeAgo(msg.sentAt)}</span>
                        </div>
                        <div className={`px-4 py-2.5 rounded-2xl text-sm ${
                          isMe
                            ? 'bg-primary-600 text-white rounded-tr-sm'
                            : msg.isSystemMessage
                            ? 'bg-dark-700 text-dark-400 italic border border-dark-600'
                            : 'bg-dark-800 text-dark-200 border border-dark-700 rounded-tl-sm'
                        }`}>
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={messagesEndRef} />
            </div>
            <div className="flex gap-2 border-t border-dark-700 pt-3">
              <input type="text" value={messageText} onChange={e => setMessageText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                placeholder="Type your message..."
                className="input-field flex-1" />
              <button onClick={sendMessage} disabled={sending || !messageText.trim()} className="btn-primary px-3">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* AI Analysis */}
        {activeTab === 'AI Analysis' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card border-purple-500/20">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-purple-400" />
                <h3 className="font-semibold text-dark-100">AI Classification</h3>
                <span className="badge badge-purple ml-auto">AI Generated</span>
              </div>
              <div className="space-y-3">
                {[
                  ['Category', complaint.aiClassification?.replace(/_/g,' ')],
                  ['Confidence', `${Math.round((complaint.aiConfidence || 0) * 100)}%`],
                  ['Risk Score', `${complaint.riskScore}/100`],
                  ['Risk Level', complaint.riskLevel],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between py-2 border-b border-dark-800">
                    <span className="text-sm text-dark-400">{label}</span>
                    <span className="text-sm font-medium text-dark-200">{value}</span>
                  </div>
                ))}
              </div>
              {complaint.aiSummary && (
                <div className="mt-4 p-3 bg-dark-800 rounded-lg">
                  <p className="text-xs text-dark-400">{complaint.aiSummary}</p>
                </div>
              )}
            </div>
            <div className="card border-yellow-500/20">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
                <h3 className="font-semibold text-dark-100">AI Disclaimer</h3>
              </div>
              <div className="space-y-3 text-sm text-dark-400">
                <p>• All AI results are <strong className="text-yellow-400">suggestions only</strong> and require human review.</p>
                <p>• AI does <strong className="text-red-400">not make legally binding decisions</strong>.</p>
                <p>• Confidence scores indicate model certainty, not legal validity.</p>
                <p>• Final decisions are made by certified trade mediators and relevant authorities.</p>
              </div>
              <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <p className="text-xs text-yellow-400 font-medium">
                  ⚠️ This case has been flagged for human review by a qualified mediator before any action is taken.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
