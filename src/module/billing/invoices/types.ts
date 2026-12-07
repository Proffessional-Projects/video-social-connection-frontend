import type { Pagination } from '@/module/common/types'

import type { InvoiceStatus } from './constants'

export interface InvoiceLineItemPeriod {
  start: number
  end: number
}

export interface InvoiceLineItem {
  id: string
  description?: string
  period?: InvoiceLineItemPeriod
  amount: number
  currency: string
}

export interface InvoiceLines {
  object: 'list'
  data: InvoiceLineItem[]
  has_more: boolean
  total_count: number
}

export interface Invoice {
  id: string
  object: 'invoice'
  amount_due: number
  amount_paid: number
  amount_remaining?: number
  total?: number
  currency: string
  status: InvoiceStatus
  customer: string
  created: number
  hosted_invoice_url?: string | null
  invoice_pdf?: string | null
  description?: string | null
  number?: string | null
  lines?: InvoiceLines
  metadata?: Record<string, string>
}

export interface CreateInvoiceRequest {
  customerId: string
  amount: number
  currency: string
  description: string
  metadata?: Record<string, string>
}

export interface PayInvoiceRequest {
  payWithCard: boolean
}

export interface InvoicePaginationParams {
  page?: number
  limit?: number
  status?: InvoiceStatus
}

export interface InvoicePaginationResponse {
  invoices: Invoice[]
  pagination: Pagination
}
