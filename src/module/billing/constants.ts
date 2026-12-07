import type { PaymentMethod, Plan } from './types'

export enum BILLING_PERIOD {
  YEARLY = 'yearly',
  MONTHLY = 'monthly'
}

export const BILLING_PLANS: Plan[] = [
  {
    name: 'Free',
    price: 0,
    period: BILLING_PERIOD.MONTHLY,
    features: [
      'Basic viral content discovery',
      'Limited analytics (5 channels/month)',
      'Script analyzer (3 scripts/month)',
      'Community support'
    ],
    limitations: [
      'No competitor finder',
      'No script rewriter',
      'No manual posting'
    ]
  },
  {
    name: 'Pro',
    price: 29,
    period: BILLING_PERIOD.MONTHLY,
    popular: true,
    features: [
      'Unlimited viral content discovery',
      'Unlimited analytics',
      'Unlimited script analysis & rewriting',
      'Competitor finder',
      'Manual posting to all platforms',
      'Advanced search filters',
      'Priority support',
      'Export data & reports'
    ]
  },
  {
    name: 'Agency',
    price: 99,
    period: BILLING_PERIOD.MONTHLY,
    features: [
      'Everything in Pro',
      'Manage up to 10 team members',
      'White-label reports',
      'API access',
      'Custom integrations',
      'Dedicated account manager',
      'Custom training sessions'
    ]
  }
]

export const DEFAULT_PAYMENT_METHOD: PaymentMethod = {
  last4: '4242',
  expMonth: 12,
  expYear: 2025,
  brand: 'Card'
}
