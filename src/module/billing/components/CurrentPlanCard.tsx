import { useMemo } from 'react'
import { Calendar, Zap } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import type { Subscription } from '@/module/billing/subscriptions/types'

import { PlanTier } from '../subscriptions/constants'

type CurrentPlanCardProps = {
  subscription: Subscription | null
  isLoading: boolean
  onCancelPlan: () => void
  onResumePlan?: () => void
  onAutoRechargeChange?: (enabled: boolean) => void
  isAutoRechargePending?: boolean
}

const { billing } = strings

export const CurrentPlanCard = ({
  subscription,
  isLoading,
  onCancelPlan,
  onResumePlan,
  onAutoRechargeChange,
  isAutoRechargePending = false
}: CurrentPlanCardProps) => {
  // Get current plan data directly from subscription
  const currentPlanData = useMemo(() => {
    if (!subscription) return null
    // The plan data is already in subscription.subscriptionId
    return subscription.subscriptionId
  }, [subscription])

  // Get current plan name
  const currentPlanName = useMemo(() => {
    return currentPlanData?.name || null
  }, [currentPlanData])

  // Calculate summary text
  const summaryText = useMemo(() => {
    if (!currentPlanData) return billing.currentPlan.summary.free
    if (currentPlanData.monthlyPrice > 0) {
      return billing.currentPlan.summary.paidMonthly.replace(
        '{{price}}',
        (currentPlanData.monthlyPrice / 100).toFixed(2)
      )
    }
    return billing.currentPlan.summary.free
  }, [currentPlanData])

  // Get next billing date from subscription (usageResetDate)
  const nextBillingDateText = useMemo(() => {
    if (!subscription) {
      return billing.currentPlan.nextBillingDate.replace(
        '{{date}}',
        billing.dates.nextBilling
      )
    }
    // Use usageResetDate as the next billing/reset date
    const resetDate = new Date(subscription.usageResetDate).toLocaleDateString(
      'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }
    )
    return billing.currentPlan.nextBillingDate.replace('{{date}}', resetDate)
  }, [subscription])

  // Show loading skeleton while fetching subscription
  if (isLoading) {
    return (
      <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
        <div className="mb-4 flex items-center gap-2">
          <Skeleton className="size-5 rounded" />
          <Skeleton className="h-6 w-32" />
        </div>
        <Skeleton className="mb-4 h-4 w-48" />
        <div className="flex items-center gap-2">
          <Skeleton className="size-4 rounded" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="mt-4 flex flex-col items-end space-y-2">
          <Skeleton className="h-9 w-32 rounded-xl" />
          <Skeleton className="h-9 w-32 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!subscription || !currentPlanName) {
    return null
  }

  const isCancelled =
    subscription.cancelAtPeriodEnd || Boolean(subscription.canceledAt)

  return (
    <div className="rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white shadow-lg shadow-blue-500/30">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
        <div className="flex-1">
          <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-center">
            <div className="order-2 flex items-center gap-2 sm:order-1">
              <Zap className="size-5" />
              <Typography
                variant="subtitle"
                className="font-semibold text-white"
              >
                {billing.currentPlan.title.replace('{{plan}}', currentPlanName)}
              </Typography>
            </div>
            {isCancelled && (
              <span className="order-1 ml-auto rounded-full bg-yellow-500/20 px-2 py-0.5 text-xs text-yellow-300 sm:order-2 sm:ml-2">
                {billing.currentPlan.cancelling}
              </span>
            )}
          </div>
          <Typography variant="extraSmall" className="mb-4 text-blue-100">
            {summaryText}
          </Typography>
          {isCancelled && (
            <Typography variant="extraSmall" className="mb-2 text-yellow-300">
              Your subscription will be cancelled on {nextBillingDateText}. You
              will retain access until then.
            </Typography>
          )}
          <div
            className={cn('flex flex-col gap-2', {
              hidden: subscription.subscriptionId.tier === PlanTier.FREE
            })}
          >
            <div className="flex items-center gap-2 text-blue-100">
              <Calendar className="size-4" />
              <Typography variant="extraSmall" className="text-blue-100">
                {isCancelled
                  ? `Access until: ${nextBillingDateText}`
                  : nextBillingDateText}
              </Typography>
            </div>
            {onAutoRechargeChange && (
              <label
                className={cn(
                  'flex cursor-pointer items-center gap-2 text-blue-100',
                  isAutoRechargePending && 'pointer-events-none opacity-70'
                )}
              >
                <Checkbox
                  checked={
                    subscription.autoRecharge ?? !subscription.cancelAtPeriodEnd
                  }
                  onCheckedChange={(checked) =>
                    onAutoRechargeChange(checked === true)
                  }
                  disabled={isAutoRechargePending}
                  className="border-blue-200 data-[state=checked]:border-white data-[state=checked]:bg-white"
                />
                <Typography variant="extraSmall" className="text-blue-100">
                  {billing.currentPlan.autoRecharge}
                </Typography>
              </label>
            )}
          </div>
        </div>
        <div className="flex flex-col space-y-2 text-right">
          {isCancelled && (
            <Button
              size="sm"
              onClick={onResumePlan}
              className="rounded-xl bg-green-500 hover:bg-green-600"
            >
              Resume subscription
            </Button>
          )}
          {subscription.subscriptionId.tier !== PlanTier.FREE &&
            !isCancelled && (
              <Button
                size="sm"
                variant="destructive"
                onClick={onCancelPlan}
                className="rounded-xl"
              >
                Cancel plan
              </Button>
            )}
        </div>
      </div>
    </div>
  )
}
