import { useEffect } from 'react'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  cancelSubscription,
  createSubscriptionCheckout,
  createSubscriptionIntent,
  getSubscription,
  getSubscriptionHistory,
  getSubscriptionPlans,
  getSubscriptionUsage,
  resumeSubscription,
  updateAutoRecharge,
  verifySubscriptionSession
} from './services'
import type {
  CancelSubscriptionRequest,
  CreateSubscriptionCheckoutRequest,
  CreateSubscriptionIntentRequest
} from './types'

/**
 * Hook to fetch available subscription plans
 */
export const useSubscriptionPlans = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION_PLANS],
    queryFn: getSubscriptionPlans
  })
}

/**
 * Hook to fetch current subscription
 */
export const useSubscription = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION],
    queryFn: getSubscription
  })
}

/**
 * Hook to fetch subscription history
 */
export const useSubscriptionHistory = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION_HISTORY],
    queryFn: getSubscriptionHistory
  })
}

/**
 * Hook to fetch usage stats and limits
 */
export const useSubscriptionUsage = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION_USAGE],
    queryFn: getSubscriptionUsage
  })
}

/**
 * Hook to create subscription checkout
 */
export const useCreateSubscriptionCheckout = () => {
  return useMutation({
    mutationFn: (data: CreateSubscriptionCheckoutRequest) =>
      createSubscriptionCheckout(data),
    onSuccess: (data) => {
      // Redirect to Stripe Checkout
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
      }
    }
  })
}

/**
 * Hook to create subscription intent
 */
export const useCreateSubscriptionIntent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateSubscriptionIntentRequest) =>
      createSubscriptionIntent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION]
      })
    }
  })
}

/**
 * Hook to cancel subscription
 */
export const useCancelSubscription = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data?: CancelSubscriptionRequest) => cancelSubscription(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION_HISTORY]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION_USAGE]
      })
    }
  })
}

export const useResumeSubscription = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: resumeSubscription,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION_USAGE]
      })
    }
  })
}

/**
 * Hook to update auto-recharge
 */
export const useUpdateAutoRecharge = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (autoRecharge: boolean) => updateAutoRecharge(autoRecharge),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION]
      })
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION_USAGE]
      })
    }
  })
}

/**
 * Hook to verify subscription checkout session
 */
export const useVerifySubscriptionSession = (sessionId: string | null) => {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION, 'verify', sessionId],
    queryFn: () => {
      if (!sessionId) throw new Error('Session ID is required')
      return verifySubscriptionSession(sessionId)
    },
    enabled: !!sessionId
  })

  useEffect(() => {
    if (query.isSuccess && query.data) {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.STRIPE_SUBSCRIPTION]
      })
    }
  }, [query.isSuccess, query.data, queryClient])

  return query
}
