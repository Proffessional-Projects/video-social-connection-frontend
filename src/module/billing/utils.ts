import { BILLING_PERIOD } from '@/module/billing/constants'
import type { BillingCycle, Plan } from '@/module/billing/types'

type DisplayedPlanPrice = {
  price: number
  period: BILLING_PERIOD
}

export const getDisplayedPlanPrice = (
  plan: Plan,
  billingCycle: BillingCycle
): DisplayedPlanPrice => {
  // Free plan (or any 0-priced plan) should always show its base price.
  if (plan.price <= 0) {
    return { price: plan.price, period: plan.period }
  }

  // If user selects yearly billing, show yearly total with discount.
  if (billingCycle === BILLING_PERIOD.YEARLY) {
    return {
      price: Math.floor(plan.price * 12 * 0.8),
      period: BILLING_PERIOD.YEARLY
    }
  }

  return { price: plan.price, period: plan.period }
}
