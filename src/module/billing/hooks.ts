import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  downloadInvoice,
  fetchBillingPlans,
  fetchBillingSubscription,
  fetchPaymentMethod,
  selectPlan,
  updatePaymentMethod
} from './services'
import type { SelectPlanRequest, UpdatePaymentMethodRequest } from './types'

export const useBillingPlans = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.BILLING_PLANS],
    queryFn: fetchBillingPlans
  })
}

export const useBillingSubscription = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.BILLING_SUBSCRIPTION],
    queryFn: fetchBillingSubscription
  })
}

export const useBillingPaymentMethod = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.BILLING_PAYMENT_METHOD],
    queryFn: fetchPaymentMethod
  })
}

export const useSelectPlan = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.BILLING_SUBSCRIPTION, 'select-plan'],
    mutationFn: (req: SelectPlanRequest) => selectPlan(req),
    onSuccess: (data) => {
      queryClient.setQueryData([REACT_QUERY_KEYS.BILLING_SUBSCRIPTION], data)
    }
  })
}

export const useUpdatePaymentMethod = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.BILLING_PAYMENT_METHOD, 'update'],
    mutationFn: (req: UpdatePaymentMethodRequest) => updatePaymentMethod(req),
    onSuccess: (data) => {
      queryClient.setQueryData([REACT_QUERY_KEYS.BILLING_PAYMENT_METHOD], data)
    }
  })
}

export const useDownloadInvoice = () => {
  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.BILLING_HISTORY, 'download-invoice'],
    mutationFn: (invoiceId: string) => downloadInvoice(invoiceId)
  })
}
