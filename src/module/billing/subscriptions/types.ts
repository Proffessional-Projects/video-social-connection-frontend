import { BillingInterval, PlanTier, SubscriptionStatus } from './constants'

// Actual API response structure
export interface Subscription {
  _id: string
  userId: string
  subscriptionId: PlanDefinition // Nested plan object
  status: SubscriptionStatus
  currentTier: PlanTier
  billingInterval: BillingInterval
  cancelAtPeriodEnd: boolean
  autoRecharge?: boolean
  isPaused: boolean
  isCurrent: boolean
  analyticsChannelsUsedThisMonth: number
  scriptsAnalyzedThisMonth: number
  usageResetDate: string
  createdAt: string
  canceledAt?: string
  updatedAt: string
}

// Legacy Stripe subscription format (for compatibility)
export interface StripeSubscription {
  id: string
  object: 'subscription'
  status: SubscriptionStatus
  current_period_start: number
  current_period_end: number
  cancel_at_period_end: boolean
  canceled_at?: number
  items: {
    data: SubscriptionItem[]
  }
  customer: string
  metadata?: Record<string, string>
}

export interface SubscriptionItem {
  id: string
  price: {
    id: string
    amount: number
    currency: string
    recurring?: {
      interval: BillingInterval
    }
  }
}

export interface PlanDefinition {
  _id?: string
  name: string
  tier: PlanTier
  stripePriceIdMonthly: string | null
  description: string
  monthlyPrice: number
  currency: string
  featureLimits: FeatureLimits
  features: string[]
  disabledFeatures?: string[]
  isActive?: boolean
  isMostPopular?: boolean
  sortOrder?: number
  createdAt?: string
  updatedAt?: string
}

export interface FeatureLimits {
  viralContentDiscovery: 'basic' | 'unlimited'
  analyticsChannelsPerMonth: number // -1 for unlimited
  scriptAnalyzerPerMonth: number // -1 for unlimited
  scriptRewriter: boolean
  competitorFinder: boolean
  manualPosting: boolean
  advancedSearchFilters?: boolean
  exportDataReports?: boolean
  teamMembers?: number
  whiteLabelReports?: boolean
  apiAccess?: boolean
  customIntegrations?: boolean
  dedicatedAccountManager?: boolean
  customTrainingSessions?: boolean
}

export interface CreateSubscriptionCheckoutRequest {
  priceId: string
  successUrl: string
  cancelUrl: string
  metadata?: Record<string, string>
}

export interface CreateSubscriptionIntentRequest {
  priceId: string
  metadata?: Record<string, string>
}

export interface UpdateSubscriptionRequest {
  newPriceId: string
}

export interface CancelSubscriptionRequest {
  cancelAtPeriodEnd?: boolean
}

/** Feature usage with monthly and daily limits (GET /stripe/subscriptions/usage) */
export interface FeatureUsageWithDaily {
  used: number
  limit: number
  dailyUsed: number
  dailyLimit: number
}

export interface FeatureUsage {
  used: number
  limit: number
}

export interface UsageStats {
  scriptAnalyzer: FeatureUsageWithDaily
  scriptRewriter: FeatureUsageWithDaily
  competitorFinder: FeatureUsageWithDaily
  channelTranscripts: FeatureUsage
  videoTranscripts: FeatureUsage
  resetDate: string
  lastDailyReset: string | null
}
