import type { BILLING_PERIOD } from './constants'

export type BillingCycle = 'monthly' | 'yearly'

export type Plan = {
  name: string
  price: number
  period: BILLING_PERIOD
  popular?: boolean
  features: string[]
  limitations?: string[]
}

export type BillingSubscription = {
  currentPlanName: string
  billingCycle: BillingCycle
  nextBillingDate: string
  accessUntilDate?: string
  status: 'active' | 'cancelled'
}

export type SelectPlanRequest = {
  planName: string
  billingCycle: BillingCycle
}

export type UpdatePaymentMethodRequest = {
  last4: string
  expMonth: number
  expYear: number
  brand?: string
}

export type PaymentMethod = {
  last4: string
  expMonth: number
  expYear: number
  brand?: string
}

export type BillingHistoryItem = {
  id: number | string
  date: string
  amount: number
  currency: string
  status: string
  statusRaw?: string
  invoice: string
  description: string
  startDate: string
  endDate: string
  invoiceUrl: string | null
  pdfUrl: string | null
  number: string | null
}
