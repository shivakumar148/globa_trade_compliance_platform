// Status colors and labels
export const STATUS_CONFIG = {
  SUBMITTED:           { label: 'Submitted',            color: 'badge-blue',   dot: 'bg-blue-400' },
  UNDER_VERIFICATION:  { label: 'Under Verification',   color: 'badge-yellow', dot: 'bg-yellow-400' },
  VERIFIED:            { label: 'Verified',              color: 'badge-green',  dot: 'bg-emerald-400' },
  RESPONDENT_NOTIFIED: { label: 'Respondent Notified',  color: 'badge-purple', dot: 'bg-purple-400' },
  RESPONSE_RECEIVED:   { label: 'Response Received',    color: 'badge-blue',   dot: 'bg-blue-400' },
  INVESTIGATION:       { label: 'Investigation',         color: 'badge-orange', dot: 'bg-orange-400' },
  NEGOTIATION:         { label: 'Negotiation',           color: 'badge-purple', dot: 'bg-purple-400' },
  RESOLUTION_PROPOSED: { label: 'Resolution Proposed',  color: 'badge-blue',   dot: 'bg-blue-400' },
  ACCEPTED:            { label: 'Accepted',              color: 'badge-green',  dot: 'bg-emerald-400' },
  REJECTED:            { label: 'Rejected',              color: 'badge-red',    dot: 'bg-red-400' },
  ESCALATED:           { label: 'Escalated',             color: 'badge-red',    dot: 'bg-red-400' },
  RESOLVED:            { label: 'Resolved',              color: 'badge-green',  dot: 'bg-emerald-400' },
  CLOSED:              { label: 'Closed',                color: 'badge-gray',   dot: 'bg-dark-400' },
}

export const SEVERITY_CONFIG = {
  LOW:      { label: 'Low',      color: 'badge-green',  icon: '●' },
  MEDIUM:   { label: 'Medium',   color: 'badge-yellow', icon: '●' },
  HIGH:     { label: 'High',     color: 'badge-orange', icon: '●' },
  CRITICAL: { label: 'Critical', color: 'badge-red',    icon: '●' },
}

export const CATEGORY_LABELS = {
  PAYMENT_DISPUTE:       'Payment Dispute',
  PRODUCT_QUALITY:       'Product Quality',
  SHIPMENT_LOGISTICS:    'Shipment & Logistics',
  CONTRACT_VIOLATION:    'Contract Violation',
  DOCUMENTATION_ERROR:   'Documentation Error',
  CUSTOMS_ISSUE:         'Customs Issue',
  FRAUD:                 'Fraud / Scam',
  INTELLECTUAL_PROPERTY: 'Intellectual Property',
  REGULATORY_COMPLIANCE: 'Regulatory Compliance',
  INSURANCE_CLAIM:       'Insurance Claim',
  OTHER:                 'Other',
}

export const ROLE_LABELS = {
  IMPORTER:          'Importer',
  EXPORTER:          'Exporter',
  LOGISTICS_PROVIDER:'Logistics Provider',
  MEDIATOR:          'Mediator',
  ADMIN:             'Administrator',
  SUPER_ADMIN:       'Super Admin',
}

export function formatCurrency(amount, currency = 'USD') {
  if (!amount) return 'N/A'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
}

export function formatDate(date) {
  if (!date) return 'N/A'
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  }).format(new Date(date))
}

export function formatDateTime(date) {
  if (!date) return 'N/A'
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  }).format(new Date(date))
}

export function getRiskColor(score) {
  if (score >= 70) return 'text-red-400'
  if (score >= 40) return 'text-yellow-400'
  return 'text-emerald-400'
}

export function getRiskBg(score) {
  if (score >= 70) return 'bg-red-500/20 border-red-500/30 text-red-400'
  if (score >= 40) return 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400'
  return 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
}

export function timeAgo(date) {
  if (!date) return ''
  const now = new Date()
  const d = new Date(date)
  const diff = Math.floor((now - d) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`
  return `${Math.floor(diff/86400)}d ago`
}

export function getSLAStatus(slaDeadline) {
  if (!slaDeadline) return { label: 'No SLA', color: 'text-dark-400' }
  const now = new Date()
  const deadline = new Date(slaDeadline)
  const hoursLeft = (deadline - now) / 3600000
  if (hoursLeft < 0) return { label: 'SLA Breached', color: 'text-red-400', breached: true }
  if (hoursLeft < 24) return { label: `${Math.round(hoursLeft)}h left`, color: 'text-red-400', warning: true }
  if (hoursLeft < 72) return { label: `${Math.round(hoursLeft/24)}d left`, color: 'text-yellow-400', warning: true }
  return { label: `${Math.round(hoursLeft/24)}d left`, color: 'text-emerald-400' }
}
