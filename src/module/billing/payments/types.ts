import type {
  CheckoutSessionStatus,
  PaymentIntentStatus,
  PaymentStatus
} from './constants'

export interface PaymentIntent {
  id: string
  object: 'payment_intent'
  client_secret: string
  amount: number
  currency: string
  status: PaymentIntentStatus
  description?: string
  metadata?: Record<string, string>
  payment_method?: string
  charges?: {
    data: Charge[]
  }
}

export interface Charge {
  id: string
  paid: boolean
  amount: number
  currency: string
  status: string
}

export interface CreatePaymentIntentRequest {
  amount: number
  currency: string
  description: string
  metadata?: Record<string, string>
  guestEmail?: string
}

export interface CheckoutSession {
  id: string
  object: 'checkout.session'
  url: string
  status: CheckoutSessionStatus
  payment_status: PaymentStatus
  amount_total: number
  currency: string
  customer?: string
  mode: 'payment' | 'subscription'
}

export interface CreateCheckoutSessionRequest {
  amount: number
  currency: string
  description: string
  successUrl: string
  cancelUrl: string
  metadata?: Record<string, string>
  guestEmail?: string
}
