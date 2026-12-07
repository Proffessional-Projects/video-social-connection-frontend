import {
  PLAN_TIER_DISPLAY,
  PlanTier,
  SUBSCRIPTION_STATUS_BADGE_COLORS,
  SUBSCRIPTION_STATUS_COLORS,
  SUBSCRIPTION_STATUS_DISPLAY,
  SubscriptionStatus
} from './constants'
import type { FeatureLimits, PlanDefinition, Subscription } from './types'

/**
 * Format amount from cents to dollars
 */
export const formatSubscriptionAmount = (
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
 * Get display text for subscription status
 */
export const getSubscriptionStatusDisplay = (
  status: SubscriptionStatus
): string => {
  return SUBSCRIPTION_STATUS_DISPLAY[status] ?? status
}

/**
 * Get color class for subscription status
 */
export const getSubscriptionStatusColor = (
  status: SubscriptionStatus
): string => {
  return SUBSCRIPTION_STATUS_COLORS[status] ?? 'text-gray-400'
}

/**
 * Get badge color class for subscription status
 */
export const getSubscriptionStatusBadgeColor = (
  status: SubscriptionStatus
): string => {
  return (
    SUBSCRIPTION_STATUS_BADGE_COLORS[status] ??
    'bg-gray-500/20 border-gray-500/30 text-gray-400'
  )
}

/**
 * Get display name for plan tier
 */
export const getPlanTierDisplay = (tier: PlanTier): string => {
  return PLAN_TIER_DISPLAY[tier] ?? tier
}

/**
 * Format subscription period dates
 */
export const formatSubscriptionPeriod = (
  start: number,
  end: number
): { startDate: string; endDate: string } => {
  const startDate = new Date(start * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
  const endDate = new Date(end * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
  return { startDate, endDate }
}

/**
 * Check if subscription is active
 */
export const isSubscriptionActive = (subscription: Subscription): boolean => {
  return subscription.status === 'active'
}

/**
 * Check if subscription is canceled
 */
export const isSubscriptionCanceled = (subscription: Subscription): boolean => {
  return subscription.status === 'canceled'
}

/**
 * Check if subscription will cancel at period end
 */
export const willCancelAtPeriodEnd = (subscription: Subscription): boolean => {
  return subscription.cancelAtPeriodEnd === true
}

/**
 * Get days until subscription renewal
 */
export const getDaysUntilRenewal = (subscription: Subscription): number => {
  const now = Date.now()
  const resetDate = new Date(subscription.usageResetDate).getTime()
  const daysUntil = Math.ceil((resetDate - now) / (24 * 60 * 60 * 1000))
  return Math.max(0, daysUntil)
}

/**
 * Check if feature is available based on limits
 */
export const hasFeatureAccess = (
  limits: FeatureLimits,
  feature: keyof FeatureLimits
): boolean => {
  const value = limits[feature]
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') return value === 'unlimited'
  if (typeof value === 'number') return value === -1 || value > 0
  return false
}

/**
 * Get plan by tier
 */
export const getPlanByTier = (
  plans: PlanDefinition[],
  tier: PlanTier
): PlanDefinition | undefined => {
  return plans.find((plan) => plan.tier === tier)
}

/**
 * Check if user can upgrade to plan
 */
export const canUpgradeToPlan = (
  currentTier: PlanTier | null,
  targetTier: PlanTier
): boolean => {
  if (!currentTier) return true

  const tierOrder: PlanTier[] = [PlanTier.FREE, PlanTier.PRO, PlanTier.AGENCY]
  const currentIndex = tierOrder.indexOf(currentTier)
  const targetIndex = tierOrder.indexOf(targetTier)

  return targetIndex > currentIndex
}

/**
 * Check if user can downgrade to plan
 */
export const canDowngradeToPlan = (
  currentTier: PlanTier | null,
  targetTier: PlanTier
): boolean => {
  if (!currentTier) return false

  const tierOrder: PlanTier[] = [PlanTier.FREE, PlanTier.PRO, PlanTier.AGENCY]
  const currentIndex = tierOrder.indexOf(currentTier)
  const targetIndex = tierOrder.indexOf(targetTier)

  return targetIndex < currentIndex
}
