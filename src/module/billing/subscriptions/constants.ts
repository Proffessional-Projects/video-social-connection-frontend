export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELED = 'canceled',
  PAST_DUE = 'past_due',
  UNPAID = 'unpaid',
  INCOMPLETE = 'incomplete',
  TRIALING = 'trialing'
}

export enum PlanTier {
  FREE = 'free',
  BASIC = 'basic',
  PRO = 'pro',
  AGENCY = 'agency'
}

export enum BillingInterval {
  MONTH = 'month',
  YEAR = 'year'
}

export const SUBSCRIPTION_STATUS_DISPLAY: Record<SubscriptionStatus, string> = {
  active: 'Active',
  canceled: 'Canceled',
  past_due: 'Past Due',
  unpaid: 'Unpaid',
  incomplete: 'Incomplete',
  trialing: 'Trialing'
}

export const SUBSCRIPTION_STATUS_COLORS: Record<SubscriptionStatus, string> = {
  active: 'text-green-400',
  canceled: 'text-red-400',
  past_due: 'text-orange-400',
  unpaid: 'text-red-500',
  incomplete: 'text-yellow-400',
  trialing: 'text-blue-400'
}

export const SUBSCRIPTION_STATUS_BADGE_COLORS: Record<
  SubscriptionStatus,
  string
> = {
  active: 'bg-green-500/20 border-green-500/30 text-green-400',
  canceled: 'bg-red-500/20 border-red-500/30 text-red-400',
  past_due: 'bg-orange-500/20 border-orange-500/30 text-orange-400',
  unpaid: 'bg-red-600/20 border-red-600/30 text-red-500',
  incomplete: 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400',
  trialing: 'bg-blue-500/20 border-blue-500/30 text-blue-400'
}

export const PLAN_TIER_DISPLAY: Record<PlanTier, string> = {
  free: 'Free',
  basic: 'Basic',
  pro: 'Pro',
  agency: 'Agency'
}

export const BILLING_INTERVAL_DISPLAY: Record<BillingInterval, string> = {
  month: 'Monthly',
  year: 'Yearly'
}
