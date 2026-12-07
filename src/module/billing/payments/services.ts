import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import {
  CheckoutSessionStatus,
  PaymentIntentStatus,
  PaymentStatus
} from './constants'
import type {
  CheckoutSession,
  CreateCheckoutSessionRequest,
  CreatePaymentIntentRequest,
  PaymentIntent
} from './types'

const USE_MOCK_BILLING =
  String(import.meta.env.VITE_USE_MOCK_AUTH ?? '').toLowerCase() === 'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Create Payment Intent for custom UI flow
 */
export const createPaymentIntent = async (
  data: CreatePaymentIntentRequest
): Promise<PaymentIntent> => {
  if (USE_MOCK_BILLING) {
    await sleep(500)
    const intent: PaymentIntent = {
      id: `pi_${Date.now()}`,
      object: 'payment_intent',
      client_secret: `pi_${Date.now()}_secret_mock`,
      amount: data.amount,
      currency: data.currency,
      status: PaymentIntentStatus.REQUIRES_PAYMENT_METHOD,
      description: data.description,
      metadata: data.metadata
    }
    return intent
  }

  const response = await axiosInstance.post<{
    data: PaymentIntent
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_PAYMENT_INTENT, data)

  return response.data.data
}

/**
 * Get Payment Intent by ID
 */
export const getPaymentIntent = async (
  intentId: string
): Promise<PaymentIntent> => {
  if (USE_MOCK_BILLING) {
    await sleep(200)
    const intent: PaymentIntent = {
      id: intentId,
      object: 'payment_intent',
      client_secret: `${intentId}_secret_mock`,
      amount: 2000,
      currency: 'usd',
      status: PaymentIntentStatus.SUCCEEDED,
      payment_method: 'pm_mock',
      charges: {
        data: [
          {
            id: 'ch_mock',
            paid: true,
            amount: 2000,
            currency: 'usd',
            status: 'succeeded'
          }
        ]
      }
    }
    return intent
  }

  const response = await axiosInstance.get<{
    data: PaymentIntent
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_PAYMENT_INTENT_BY_ID.replace(':id', intentId))

  return response.data.data
}

/**
 * Create Checkout Session for redirect flow
 */
export const createCheckoutSession = async (
  data: CreateCheckoutSessionRequest
): Promise<CheckoutSession> => {
  if (USE_MOCK_BILLING) {
    await sleep(500)
    const session: CheckoutSession = {
      id: `cs_test_${Date.now()}`,
      object: 'checkout.session',
      url: `https://checkout.stripe.com/pay/cs_test_${Date.now()}`,
      status: CheckoutSessionStatus.OPEN,
      payment_status: PaymentStatus.UNPAID,
      amount_total: data.amount,
      currency: data.currency,
      mode: 'payment'
    }
    return session
  }

  const response = await axiosInstance.post<{
    data: CheckoutSession
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_PAYMENT_CHECKOUT, data)

  return response.data.data
}

/**
 * Verify Checkout Session
 */
export const verifyCheckoutSession = async (
  sessionId: string
): Promise<CheckoutSession> => {
  if (USE_MOCK_BILLING) {
    await sleep(200)
    const session: CheckoutSession = {
      id: sessionId,
      object: 'checkout.session',
      url: `https://checkout.stripe.com/pay/${sessionId}`,
      status: CheckoutSessionStatus.COMPLETE,
      payment_status: PaymentStatus.PAID,
      amount_total: 2000,
      currency: 'usd',
      customer: 'cus_mock',
      mode: 'payment'
    }
    return session
  }

  const response = await axiosInstance.get<{
    data: CheckoutSession
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_PAYMENT_VERIFY_SESSION.replace(':sessionId', sessionId))

  return response.data.data
}
