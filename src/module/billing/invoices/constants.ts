export enum InvoiceStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  PAID = 'paid',
  VOID = 'void',
  UNCOLLECTIBLE = 'uncollectible'
}

export const DEFAULT_PAGE = 1
export const DEFAULT_LIMIT = 10
export const MAX_LIMIT = 50

export const INVOICE_STATUS_DISPLAY: Record<InvoiceStatus, string> = {
  draft: 'Draft',
  open: 'Open',
  paid: 'Paid',
  void: 'Void',
  uncollectible: 'Uncollectible'
}

export const INVOICE_STATUS_COLORS: Record<InvoiceStatus, string> = {
  draft: 'text-gray-400',
  open: 'text-orange-400',
  paid: 'text-green-400',
  void: 'text-red-400',
  uncollectible: 'text-red-500'
}

export const INVOICE_STATUS_BADGE_COLORS: Record<InvoiceStatus, string> = {
  draft: 'bg-gray-500/20 border-gray-500/30 text-gray-400',
  open: 'bg-orange-500/20 border-orange-500/30 text-orange-400',
  paid: 'bg-green-500/20 border-green-500/30 text-green-400',
  void: 'bg-red-500/20 border-red-500/30 text-red-400',
  uncollectible: 'bg-red-600/20 border-red-600/30 text-red-500'
}
