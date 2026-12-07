import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  CancelSubscriptionRequest,
  CreateSubscriptionCheckoutRequest,
  CreateSubscriptionIntentRequest,
  PlanDefinition,
  Subscription,
  UsageStats
} from './types'

/** Checkout session response (backend may return Stripe session shape) */
interface CheckoutSessionResponse {
  url?: string
  id?: string
  checkoutUrl?: string
  sessionId?: string
}

/**
 * Create subscription checkout session
 */
export const createSubscriptionCheckout = async (
  data: CreateSubscriptionCheckoutRequest
): Promise<{ checkoutUrl: string; sessionId: string }> => {
  const response = await axiosInstance.post<{
    data: CheckoutSessionResponse
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_SUBSCRIPTION_CHECKOUT, data)

  const raw = response.data.data
  const checkoutUrl = raw.url ?? raw.checkoutUrl ?? ''
  const sessionId = raw.id ?? raw.sessionId ?? ''
  return { checkoutUrl, sessionId }
}

/**
 * Create subscription intent (custom UI)
 */
export const createSubscriptionIntent = async (
  data: CreateSubscriptionIntentRequest
): Promise<Subscription> => {
  const response = await axiosInstance.post<{
    data: Subscription
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_SUBSCRIPTION_INTENT, data)

  return response.data.data
}

/**
 * Get current subscription
 */
export const getSubscription = async (): Promise<Subscription | null> => {
  const response = await axiosInstance.get<{
    data: Subscription | null
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_SUBSCRIPTIONS)

  return response.data.data
}

/**
 * Get subscription history
 */
export const getSubscriptionHistory = async (): Promise<Subscription[]> => {
  const response = await axiosInstance.get<{
    data: Subscription[]
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_SUBSCRIPTION_HISTORY)

  return response.data.data
}

/**
 * Get available subscription plans
 */
export const getSubscriptionPlans = async (): Promise<PlanDefinition[]> => {
  const response = await axiosInstance.get<{
    data: PlanDefinition[]
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_SUBSCRIPTION_PLANS)

  return response.data.data
}

/**
 * Get usage stats and limits
 */
export const getSubscriptionUsage = async (): Promise<UsageStats> => {
  const response = await axiosInstance.get<{
    data: UsageStats
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_SUBSCRIPTION_USAGE)

  return response.data.data
}

/**
 * Cancel subscription
 */
export const cancelSubscription = async (
  data?: CancelSubscriptionRequest
): Promise<Subscription> => {
  const response = await axiosInstance.post<{
    data: Subscription
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_SUBSCRIPTION_CANCEL, data ?? {})

  return response.data.data
}

/**
 * Update auto-recharge (enable auto-renewal or cancel at period end)
 */
export const updateAutoRecharge = async (
  autoRecharge: boolean
): Promise<Subscription> => {
  const response = await axiosInstance.patch<{
    data: Subscription
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_SUBSCRIPTION_AUTO_RECHARGE, { autoRecharge })

  return response.data.data
}

/**
 * Resume subscription
 */
export const resumeSubscription = async (): Promise<Subscription> => {
  const response = await axiosInstance.post<{
    data: Subscription
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_SUBSCRIPTION_RESUME)

  return response.data.data
}

/**
 * Verify subscription checkout session
 */
export const verifySubscriptionSession = async (
  sessionId: string
): Promise<Subscription> => {
  const response = await axiosInstance.get<{
    data: Subscription
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_SUBSCRIPTION_VERIFY.replace(':sessionId', sessionId))

  return response.data.data
}
