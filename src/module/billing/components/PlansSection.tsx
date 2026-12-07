import { useCallback, useMemo, useState } from 'react'
import toast from 'react-hot-toast'

import ConfirmationModal from '@/components/core/Modal/ConfirmationModal'
import { Skeleton } from '@/components/ui/skeleton'
import strings from '@/locales/en.json'
import { PlanCard } from '@/module/billing/components/PlanCard'
import { BILLING_PERIOD } from '@/module/billing/constants'
import { BillingInterval } from '@/module/billing/subscriptions/constants'
import {
  useCreateSubscriptionCheckout,
  useSubscriptionPlans
} from '@/module/billing/subscriptions/hooks'
import type { PlanDefinition } from '@/module/billing/subscriptions/types'
import type { Plan } from '@/module/billing/types'
import { MODAL_STATE } from '@/module/common/constants/common'

const { billing } = strings

/** Build absolute base URL for redirects (backend requires valid URL) */
const getCheckoutBaseUrl = (): string => {
  const { origin, protocol, host } = window.location
  if (origin?.startsWith('http')) return origin
  return `${protocol}//${host}`
}

type PendingSubscription = {
  selectedPlan: PlanDefinition
  priceId: string
}

type PlansSectionProps = {
  currentPlanName: string | null
  billingInterval: BillingInterval
  onPlanChange?: () => void
}

/**
 * Transform PlanDefinition to Plan for component compatibility
 */
const transformPlanDefinitionToPlan = (planDef: PlanDefinition): Plan => {
  return {
    name: planDef.name,
    price: planDef.monthlyPrice / 100, // Convert from cents to dollars
    period: BILLING_PERIOD.MONTHLY,
    popular: planDef.isMostPopular ?? false,
    features: planDef.features,
    limitations: planDef.disabledFeatures ?? []
  }
}

export const PlansSection = ({
  currentPlanName,
  billingInterval,
  onPlanChange
}: PlansSectionProps) => {
  const [pendingSubscription, setPendingSubscription] =
    useState<PendingSubscription | null>(null)

  const { data: subscriptionPlans, isLoading: isLoadingPlans } =
    useSubscriptionPlans()
  const createCheckoutMutation = useCreateSubscriptionCheckout()

  // Transform plans data
  const plans = useMemo(() => {
    if (!subscriptionPlans) return []
    return subscriptionPlans.map((plan: PlanDefinition) =>
      transformPlanDefinitionToPlan(plan)
    )
  }, [subscriptionPlans])

  // Plan name whose upgrade/downgrade is in progress (for button loader)
  const pendingPlanName = useMemo(
    () => pendingSubscription?.selectedPlan.name ?? null,
    [pendingSubscription]
  )

  const isConfirmModalLoading = createCheckoutMutation.isPending

  const handleSelectPlan = useCallback(
    (planName: string) => {
      if (!subscriptionPlans) {
        toast.error('Plans are not loaded yet')
        return
      }

      const selectedPlan = subscriptionPlans.find(
        (p: PlanDefinition) => p.name === planName
      )
      if (!selectedPlan) {
        toast.error('Selected plan not found')
        return
      }

      const priceId = selectedPlan.stripePriceIdMonthly

      if (!priceId) {
        toast.error(
          `No monthly pricing available for ${selectedPlan.name} plan`
        )
        return
      }
      setPendingSubscription({ selectedPlan, priceId })
    },
    [subscriptionPlans]
  )

  const handleCloseConfirmModal = useCallback(() => {
    if (!isConfirmModalLoading) setPendingSubscription(null)
  }, [isConfirmModalLoading])

  const handleConfirmSubscription = useCallback(() => {
    if (!pendingSubscription) return

    const { selectedPlan, priceId } = pendingSubscription

    const baseUrlForCheckout = getCheckoutBaseUrl()
    const pathForCheckout = window.location.pathname
    const successUrl = `${baseUrlForCheckout}${pathForCheckout}?session_id={CHECKOUT_SESSION_ID}`
    const cancelUrl = `${baseUrlForCheckout}${pathForCheckout}`

    toast(billing.toasts.selectedPlan.replace('{{plan}}', selectedPlan.name))
    createCheckoutMutation.mutate(
      { priceId, successUrl, cancelUrl },
      {
        onSuccess: () => {
          setPendingSubscription(null)
          onPlanChange?.()
        }
      }
    )
  }, [pendingSubscription, createCheckoutMutation, onPlanChange])

  if (isLoadingPlans) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center">
          <Skeleton className="h-12 w-64 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl"
            >
              <Skeleton className="mb-2 h-6 w-24" />
              <div className="mb-6 flex gap-1">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-6 w-12" />
              </div>
              <div className="mb-6 space-y-3">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j} className="flex items-start gap-2">
                    <Skeleton className="size-4 rounded" />
                    <Skeleton className="h-4 flex-1" />
                  </div>
                ))}
              </div>
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (plans.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-400">No plans available</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {plans.map((plan) => {
          const normalizedInterval =
            billingInterval === BillingInterval.MONTH ? 'monthly' : 'yearly'

          return (
            <PlanCard
              key={plan.name}
              plan={plan}
              billingCycle="monthly"
              isCurrent={
                currentPlanName === plan.name &&
                normalizedInterval === 'monthly'
              }
              onSelect={handleSelectPlan}
              isSelectLoading={
                createCheckoutMutation.isPending &&
                pendingPlanName === plan.name
              }
            />
          )
        })}
      </div>

      <ConfirmationModal
        isOpen={pendingSubscription !== null}
        onClose={handleCloseConfirmModal}
        state={MODAL_STATE.SUCCESS}
        label={
          pendingSubscription
            ? billing.modals.confirmSubscription.title.replace(
                '{{plan}}',
                pendingSubscription.selectedPlan.name
              )
            : ''
        }
        description={
          pendingSubscription
            ? billing.modals.confirmSubscription.descriptionCheckout
            : ''
        }
        primaryBtnLabel={billing.modals.confirmSubscription.confirm}
        secondaryBtnLabel={billing.modals.confirmSubscription.cancel}
        primaryBtnAction={handleConfirmSubscription}
        secondaryBtnAction={handleCloseConfirmModal}
        loading={isConfirmModalLoading}
      />
    </div>
  )
}
