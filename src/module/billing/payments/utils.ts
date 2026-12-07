import {
  CHECKOUT_SESSION_STATUS_DISPLAY,
  CheckoutSessionStatus,
  MIN_PAYMENT_AMOUNT,
  PAYMENT_INTENT_STATUS_DISPLAY,
  PAYMENT_STATUS_DISPLAY,
  PaymentIntentStatus,
  PaymentStatus
} from './constants'
import type { CheckoutSession, PaymentIntent } from './types'

/**
 * Format amount from cents to dollars
 */
export const formatPaymentAmount = (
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
 * Validate payment amount
 */
export const validatePaymentAmount = (amount: number): boolean => {
  return amount >= MIN_PAYMENT_AMOUNT
}

/**
 * Get display text for Payment Intent status
 */
export const getPaymentIntentStatusDisplay = (
  status: PaymentIntentStatus
): string => {
  return PAYMENT_INTENT_STATUS_DISPLAY[status] ?? status
}

/**
 * Get display text for Checkout Session status
 */
export const getCheckoutSessionStatusDisplay = (
  status: CheckoutSessionStatus
): string => {
  return CHECKOUT_SESSION_STATUS_DISPLAY[status] ?? status
}

/**
 * Get display text for Payment status
 */
export const getPaymentStatusDisplay = (status: PaymentStatus): string => {
  return PAYMENT_STATUS_DISPLAY[status] ?? status
}

/**
 * Check if payment intent requires action (3D Secure, etc.)
 */
export const requiresAction = (intent: PaymentIntent): boolean => {
  return intent.status === 'requires_action'
}

/**
 * Check if payment intent succeeded
 */
export const isPaymentSucceeded = (intent: PaymentIntent): boolean => {
  return intent.status === 'succeeded'
}

/**
 * Check if checkout session is complete and paid
 */
export const isCheckoutComplete = (session: CheckoutSession): boolean => {
  return session.status === 'complete' && session.payment_status === 'paid'
}

/**
 * Check if checkout session expired
 */
export const isCheckoutExpired = (session: CheckoutSession): boolean => {
  return session.status === 'expired'
}
