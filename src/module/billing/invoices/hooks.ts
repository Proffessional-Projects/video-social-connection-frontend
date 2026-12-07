import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  createInvoice,
  downloadInvoice,
  getInvoiceById,
  getInvoices,
  payInvoice
} from './services'
import type {
  CreateInvoiceRequest,
  InvoicePaginationParams,
  PayInvoiceRequest
} from './types'

/**
 * Hook to fetch invoices with pagination
 */
export const useInvoices = (params?: InvoicePaginationParams) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.STRIPE_INVOICES, params],
    queryFn: () => getInvoices(params)
  })
}

/**
 * Hook to fetch a single invoice by ID
 */
export const useInvoice = (invoiceId: string) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.STRIPE_INVOICE, invoiceId],
    queryFn: () => getInvoiceById(invoiceId),
    enabled: !!invoiceId
  })
}

/**
 * Hook to create a new invoice
 */
export const useCreateInvoice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateInvoiceRequest) => createInvoice(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_INVOICES]
      })
    }
  })
}

/**
 * Hook to pay an invoice
 */
export const usePayInvoice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      invoiceId,
      data
    }: {
      invoiceId: string
      data: PayInvoiceRequest
    }) => payInvoice(invoiceId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_INVOICES]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_INVOICE, variables.invoiceId]
      })
    }
  })
}

/**
 * Hook to download invoice PDF
 */
export const useDownloadInvoice = () => {
  return useMutation({
    mutationFn: (invoiceId: string) => downloadInvoice(invoiceId),
    onSuccess: (blob, invoiceId) => {
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `invoice-${invoiceId}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    }
  })
}
