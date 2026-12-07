import { Check } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { BILLING_PERIOD } from '@/module/billing/constants'
import type { BillingCycle, Plan } from '@/module/billing/types'
import { getDisplayedPlanPrice } from '@/module/billing/utils'

type PlanCardProps = {
  plan: Plan
  billingCycle: BillingCycle
  isCurrent: boolean
  onSelect: (planName: string) => void
  isSelectLoading?: boolean
}

const { billing } = strings

export const PlanCard = ({
  plan,
  billingCycle,
  isCurrent,
  onSelect,
  isSelectLoading = false
}: PlanCardProps) => {
  const { price, period } = getDisplayedPlanPrice(plan, billingCycle)
  const periodText =
    period === BILLING_PERIOD.YEARLY
      ? billing.plans.period.yearly
      : billing.plans.period.monthly

  const containerClassName = `card-hover rounded-xl border-2 bg-zinc-900/50 p-6 backdrop-blur-xl flex flex-col ${
    plan.popular
      ? 'relative border-blue-500/50 shadow-lg shadow-blue-500/20'
      : 'border-zinc-800/50'
  }`

  const buttonClassName = (() => {
    if (isCurrent) return 'cursor-not-allowed bg-zinc-800/50 text-gray-500'
    if (plan.popular)
      return 'bg-gradient-to-r from-blue-500/80 to-blue-600/80 text-white hover:shadow-lg hover:shadow-blue-500/30'
    return 'bg-blue-500/80 text-white hover:bg-blue-600/80 hover:shadow-lg hover:shadow-blue-500/30'
  })()

  return (
    <div className={containerClassName}>
      {plan.popular ? (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 transform rounded-full bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-1 text-white shadow-lg shadow-blue-500/30">
          <Typography variant="verySmall" className="text-white">
            {billing.plans.mostPopular}
          </Typography>
        </div>
      ) : null}

      <Typography variant="subtitle" className="mb-2 text-white">
        {plan.name}
      </Typography>
      <div className="mb-6 flex gap-1">
        <Typography variant="title" className="text-white">
          ${price}
        </Typography>
        <Typography
          variant="extraSmall"
          className="flex items-center text-gray-400"
        >
          / {periodText}
        </Typography>
      </div>

      <ul className="mb-6 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <Check className="mt-0.5 size-4 flex-shrink-0 text-green-400" />
            <Typography variant="extraSmall" className="text-gray-300">
              {feature}
            </Typography>
          </li>
        ))}
        {plan.limitations?.map((limitation) => (
          <li
            key={limitation}
            className="flex items-start gap-2 text-gray-500 line-through"
          >
            <span className="size-4 flex-shrink-0" />
            <Typography variant="extraSmall" className="text-gray-500">
              {limitation}
            </Typography>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex justify-end">
        <Button
          type="button"
          onClick={() => onSelect(plan.name)}
          disabled={isCurrent || isSelectLoading}
          isLoading={isSelectLoading}
          className={cn('w-full', buttonClassName)}
        >
          {isCurrent ? billing.plans.current : billing.plans.select}
        </Button>
      </div>
    </div>
  )
}
