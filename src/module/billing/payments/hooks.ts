import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery } from '@tanstack/react-query'

import {
  createCheckoutSession,
  createPaymentIntent,
  getPaymentIntent,
  verifyCheckoutSession
} from './services'
import type {
  CreateCheckoutSessionRequest,
  CreatePaymentIntentRequest
} from './types'

/**
 * Hook to create a Payment Intent
 */
export const useCreatePaymentIntent = () => {
  return useMutation({
    mutationFn: (data: CreatePaymentIntentRequest) => createPaymentIntent(data)
  })
}

/**
 * Hook to get Payment Intent by ID
 */
export const usePaymentIntent = (intentId: string | null) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.STRIPE_PAYMENT_INTENT, intentId],
    queryFn: () => {
      if (!intentId) throw new Error('Payment Intent ID is required')
      return getPaymentIntent(intentId)
    },
    enabled: !!intentId
  })
}

/**
 * Hook to create a Checkout Session
 */
export const useCreateCheckoutSession = () => {
  return useMutation({
    mutationFn: (data: CreateCheckoutSessionRequest) =>
      createCheckoutSession(data),
    onSuccess: (session) => {
      // Redirect to Stripe Checkout
      if (session.url) {
        window.location.href = session.url
      }
    }
  })
}

/**
 * Hook to verify a Checkout Session
 */
export const useVerifyCheckoutSession = (sessionId: string | null) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.STRIPE_CHECKOUT_SESSION, sessionId],
    queryFn: () => {
      if (!sessionId) throw new Error('Session ID is required')
      return verifyCheckoutSession(sessionId)
    },
    enabled: !!sessionId
  })
}
