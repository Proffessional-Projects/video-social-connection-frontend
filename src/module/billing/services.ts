import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import {
  BILLING_PERIOD,
  BILLING_PLANS,
  DEFAULT_PAYMENT_METHOD
} from './constants'
import type {
  BillingSubscription,
  PaymentMethod,
  Plan,
  SelectPlanRequest,
  UpdatePaymentMethodRequest
} from './types'

const USE_MOCK_BILLING =
  String(import.meta.env.VITE_USE_MOCK_AUTH ?? '').toLowerCase() === 'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// --- Mock in-memory state (module-scoped) ---
let mockSubscription: BillingSubscription = {
  currentPlanName: 'Pro',
  billingCycle: BILLING_PERIOD.MONTHLY,
  nextBillingDate: 'December 11, 2024',
  accessUntilDate: undefined,
  status: 'active'
}

let mockPaymentMethod: PaymentMethod = { ...DEFAULT_PAYMENT_METHOD }

// --- Queries ---
export const fetchBillingPlans = async (): Promise<Plan[]> => {
  if (USE_MOCK_BILLING) {
    await sleep(200)
    return BILLING_PLANS
  }

  // Placeholder for future backend integration
  void axiosInstance
  void ENDPOINTS
  return BILLING_PLANS
}

export const fetchBillingSubscription =
  async (): Promise<BillingSubscription> => {
    if (USE_MOCK_BILLING) {
      await sleep(200)
      return mockSubscription
    }

    // Placeholder for future backend integration
    return mockSubscription
  }

export const fetchPaymentMethod = async (): Promise<PaymentMethod> => {
  if (USE_MOCK_BILLING) {
    await sleep(150)
    return mockPaymentMethod
  }

  // Placeholder for future backend integration
  return mockPaymentMethod
}

// --- Mutations ---
export const selectPlan = async (
  req: SelectPlanRequest
): Promise<BillingSubscription> => {
  if (USE_MOCK_BILLING) {
    await sleep(600)
    mockSubscription = {
      ...mockSubscription,
      currentPlanName: req.planName,
      billingCycle: req.billingCycle,
      status: 'active',
      accessUntilDate: undefined
    }
    return mockSubscription
  }

  // Placeholder for future backend integration
  void req
  return mockSubscription
}

export const cancelSubscription = async (): Promise<BillingSubscription> => {
  if (USE_MOCK_BILLING) {
    await sleep(500)
    mockSubscription = {
      ...mockSubscription,
      status: 'cancelled',
      accessUntilDate: 'Dec 11, 2024'
    }
    return mockSubscription
  }

  // Placeholder for future backend integration
  return mockSubscription
}

export const updatePaymentMethod = async (
  req: UpdatePaymentMethodRequest
): Promise<PaymentMethod> => {
  if (USE_MOCK_BILLING) {
    await sleep(650)
    mockPaymentMethod = {
      last4: req.last4,
      expMonth: req.expMonth,
      expYear: req.expYear,
      brand: req.brand
    }
    return mockPaymentMethod
  }

  // Placeholder for future backend integration
  void req
  return mockPaymentMethod
}

export const downloadInvoice = async (
  invoiceId: string
): Promise<{ invoiceId: string }> => {
  if (USE_MOCK_BILLING) {
    await sleep(400)
    return { invoiceId }
  }

  // Placeholder for future backend integration
  void invoiceId
  return { invoiceId }
}
