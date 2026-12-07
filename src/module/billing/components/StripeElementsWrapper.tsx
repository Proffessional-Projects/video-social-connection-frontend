import type { ReactNode } from 'react'

import { stripePromise } from '@/module/billing/stripeConfig'
import { Elements } from '@stripe/react-stripe-js'

type StripeElementsWrapperProps = {
  children: ReactNode
}

/**
 * Wraps children in Stripe Elements when VITE_STRIPE_PUBLISHABLE_KEY is set.
 * Required for Add Card flow (CardElement + createPaymentMethod).
 */
export const StripeElementsWrapper = ({
  children
}: StripeElementsWrapperProps) => {
  if (!stripePromise) return <>{children}</>

  return (
    <Elements
      stripe={stripePromise}
      options={{
        appearance: {
          theme: 'night',
          variables: { colorPrimary: '#3b82f6' }
        }
      }}
    >
      {children}
    </Elements>
  )
}
