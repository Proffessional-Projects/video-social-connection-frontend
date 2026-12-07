export enum CheckoutSessionStatus {
  OPEN = 'open',
  COMPLETE = 'complete',
  EXPIRED = 'expired'
}

export enum PaymentStatus {
  PAID = 'paid',
  UNPAID = 'unpaid',
  NO_PAYMENT_REQUIRED = 'no_payment_required'
}

export enum PaymentIntentStatus {
  REQUIRES_PAYMENT_METHOD = 'requires_payment_method',
  REQUIRES_CONFIRMATION = 'requires_confirmation',
  REQUIRES_ACTION = 'requires_action',
  PROCESSING = 'processing',
  SUCCEEDED = 'succeeded',
  CANCELED = 'canceled'
}

export const MIN_PAYMENT_AMOUNT = 50 // Minimum amount in cents

export const PAYMENT_INTENT_STATUS_DISPLAY: Record<
  PaymentIntentStatus,
  string
> = {
  requires_payment_method: 'Requires Payment Method',
  requires_confirmation: 'Requires Confirmation',
  requires_action: 'Requires Action',
  processing: 'Processing',
  succeeded: 'Succeeded',
  canceled: 'Canceled'
}

export const CHECKOUT_SESSION_STATUS_DISPLAY: Record<
  CheckoutSessionStatus,
  string
> = {
  open: 'Open',
  complete: 'Complete',
  expired: 'Expired'
}

export const PAYMENT_STATUS_DISPLAY: Record<PaymentStatus, string> = {
  paid: 'Paid',
  unpaid: 'Unpaid',
  no_payment_required: 'No Payment Required'
}

export const PAYMENT_INTENT_STATUS_COLORS: Record<PaymentIntentStatus, string> =
  {
    requires_payment_method: 'text-orange-400',
    requires_confirmation: 'text-yellow-400',
    requires_action: 'text-blue-400',
    processing: 'text-purple-400',
    succeeded: 'text-green-400',
    canceled: 'text-red-400'
  }

export const PAYMENT_STATUS_COLORS: Record<PaymentStatus, string> = {
  paid: 'text-green-400',
  unpaid: 'text-red-400',
  no_payment_required: 'text-gray-400'
}
