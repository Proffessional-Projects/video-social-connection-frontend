export interface CardDocument {
  _id: string
  userId: string
  stripePaymentMethodId: string
  last4: string
  brand: string
  expiryMonth: number
  expiryYear: number
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export interface AddCardRequest {
  paymentMethodId: string
}

// Empty object or no body required
export type SetDefaultCardRequest = Record<string, never>
