import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import { DEFAULT_LIMIT, DEFAULT_PAGE, InvoiceStatus } from './constants'
import type {
  CreateInvoiceRequest,
  Invoice,
  InvoicePaginationParams,
  InvoicePaginationResponse,
  PayInvoiceRequest
} from './types'

const USE_MOCK_BILLING =
  String(import.meta.env.VITE_USE_MOCK_AUTH ?? '').toLowerCase() === 'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Create a new invoice
 */
export const createInvoice = async (
  data: CreateInvoiceRequest
): Promise<Invoice> => {
  if (USE_MOCK_BILLING) {
    await sleep(500)
    const invoice: Invoice = {
      id: `in_${Date.now()}`,
      object: 'invoice',
      amount_due: data.amount,
      amount_paid: 0,
      currency: data.currency,
      status: InvoiceStatus.DRAFT,
      customer: data.customerId,
      created: Math.floor(Date.now() / 1000),
      description: data.description,
      metadata: data.metadata
    }
    return invoice
  }

  const response = await axiosInstance.post<{
    data: Invoice
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_INVOICES, data)

  return response.data.data
}

/**
 * Get invoice by ID
 */
export const getInvoiceById = async (invoiceId: string): Promise<Invoice> => {
  if (USE_MOCK_BILLING) {
    await sleep(200)
    const invoice: Invoice = {
      id: invoiceId,
      object: 'invoice',
      amount_due: 2000,
      amount_paid: 0,
      currency: 'usd',
      status: InvoiceStatus.OPEN,
      customer: 'mock_customer',
      created: Math.floor(Date.now() / 1000),
      hosted_invoice_url: `https://invoice.stripe.com/i/${invoiceId}`
    }
    return invoice
  }

  const response = await axiosInstance.get<{
    data: Invoice
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_INVOICE_BY_ID.replace(':id', invoiceId))

  return response.data.data
}

/**
 * Get invoices with pagination
 */
export const getInvoices = async (
  params?: InvoicePaginationParams
): Promise<InvoicePaginationResponse> => {
  if (USE_MOCK_BILLING) {
    await sleep(250)
    const page = params?.page ?? DEFAULT_PAGE
    const limit = params?.limit ?? DEFAULT_LIMIT
    const invoices: Invoice[] = []

    for (let i = 0; i < limit; i++) {
      invoices.push({
        id: `in_${Date.now()}_${i}`,
        object: 'invoice',
        amount_due: 2000,
        amount_paid: 2000,
        currency: 'usd',
        status: InvoiceStatus.PAID,
        customer: 'mock_customer',
        created: Math.floor(Date.now() / 1000) - i * 86400,
        invoice_pdf: `https://invoice.stripe.com/pdf/in_${i}.pdf`
      })
    }

    const totalItems = 50
    const totalPages = Math.ceil(totalItems / limit)
    return {
      invoices,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        nextPage: page < totalPages ? page + 1 : null,
        prevPage: page > 1 ? page - 1 : null
      }
    }
  }

  const queryParams = new URLSearchParams()
  if (params?.page) queryParams.append('page', String(params.page))
  if (params?.limit) queryParams.append('limit', String(params.limit))
  if (params?.status) queryParams.append('status', params.status)

  const response = await axiosInstance.get<{
    data: InvoicePaginationResponse | Invoice[]
    status: number
    message: string
  }>(`${ENDPOINTS.STRIPE_INVOICES}?${queryParams.toString()}`)

  const raw = response.data.data
  const page = params?.page ?? DEFAULT_PAGE
  const limit = params?.limit ?? DEFAULT_LIMIT

  if (Array.isArray(raw)) {
    const totalItems = raw.length
    const currentPage = page
    const itemsPerPage = limit
    const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage))
    return {
      invoices: raw as Invoice[],
      pagination: {
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
        nextPage: currentPage < totalPages ? currentPage + 1 : null,
        prevPage: currentPage > 1 ? currentPage - 1 : null
      }
    }
  }

  return raw as InvoicePaginationResponse
}

/**
 * Pay an invoice
 */
export const payInvoice = async (
  invoiceId: string,
  data: PayInvoiceRequest
): Promise<Invoice> => {
  if (USE_MOCK_BILLING) {
    await sleep(600)
    const invoice: Invoice = {
      id: invoiceId,
      object: 'invoice',
      amount_due: 0,
      amount_paid: 2000,
      currency: 'usd',
      status: InvoiceStatus.PAID,
      customer: 'mock_customer',
      created: Math.floor(Date.now() / 1000)
    }
    return invoice
  }

  const response = await axiosInstance.post<{
    data: Invoice
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_INVOICE_PAY.replace(':id', invoiceId), data)

  return response.data.data
}

/**
 * Download invoice PDF
 */
export const downloadInvoice = async (invoiceId: string): Promise<Blob> => {
  if (USE_MOCK_BILLING) {
    await sleep(400)
    // Return a mock PDF blob
    return new Blob(['Mock PDF content'], { type: 'application/pdf' })
  }

  const response = await axiosInstance.get<Blob>(
    `${ENDPOINTS.STRIPE_INVOICE_BY_ID.replace(':id', invoiceId)}/download`,
    {
      responseType: 'blob'
    }
  )

  return response.data
}
