import {
  INVOICE_STATUS_BADGE_COLORS,
  INVOICE_STATUS_COLORS,
  INVOICE_STATUS_DISPLAY,
  InvoiceStatus
} from './constants'
import type { Invoice } from './types'

/**
 * Format amount from cents to dollars
 */
export const formatInvoiceAmount = (
  cents: number,
  currency = 'usd'
): string => {
  const amount = cents / 100
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase()
  }).format(amount)
}

/**
 * Get display text for invoice status
 */
export const getInvoiceStatusDisplay = (status: InvoiceStatus): string => {
  return INVOICE_STATUS_DISPLAY[status] ?? status
}

/**
 * Get color class for invoice status
 */
export const getInvoiceStatusColor = (status: InvoiceStatus): string => {
  return INVOICE_STATUS_COLORS[status] ?? 'text-gray-400'
}

/**
 * Get badge color class for invoice status
 */
export const getInvoiceStatusBadgeColor = (status: InvoiceStatus): string => {
  return (
    INVOICE_STATUS_BADGE_COLORS[status] ??
    'bg-gray-500/20 border-gray-500/30 text-gray-400'
  )
}

/**
 * Format invoice date
 */
export const formatInvoiceDate = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

/**
 * Format period date (Unix timestamp)
 */
export const formatPeriodDate = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

/**
 * Get description from invoice (first line item or invoice description)
 */
export const getInvoiceDescription = (
  invoice: import('./types').Invoice
): string => {
  const firstLine = invoice.lines?.data?.[0]
  if (firstLine?.description) return firstLine.description
  if (invoice.description) return invoice.description
  return '—'
}

/**
 * Get period start/end from invoice (first line item)
 */
export const getInvoicePeriod = (
  invoice: import('./types').Invoice
): { start: number; end: number } | null => {
  const firstLine = invoice.lines?.data?.[0]
  const period = firstLine?.period
  if (period?.start != null && period?.end != null) {
    return { start: period.start, end: period.end }
  }
  return null
}

/**
 * Check if invoice can be paid
 */
export const canPayInvoice = (invoice: Invoice): boolean => {
  return invoice.status === 'open' && invoice.amount_due > 0
}

/**
 * Check if invoice is paid
 */
export const isInvoicePaid = (invoice: Invoice): boolean => {
  return invoice.status === 'paid' && invoice.amount_paid >= invoice.amount_due
}
