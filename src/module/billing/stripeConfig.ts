import { loadStripe } from '@stripe/stripe-js'

const publishableKey = import.meta.env?.VITE_STRIPE_PUBLISHABLE_KEY

/** Stripe instance promise for Elements. Null when key is not set (e.g. mock mode). */
export const stripePromise = publishableKey
  ? loadStripe(publishableKey as string)
  : null

export const isStripeEnabled = Boolean(publishableKey)
