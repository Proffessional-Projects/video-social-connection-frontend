import { Check, CreditCard, Eye, Trash2 } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import type { CardDocument } from '@/module/billing/cards/types'
import {
  formatCardExpiry,
  getCardBrandDisplayName
} from '@/module/billing/cards/utils'

type PaymentMethodCardProps = {
  card: CardDocument
  onSetDefault: () => void
  onDelete: () => void
  onView: () => void
  isSettingDefault?: boolean
  isDeleting?: boolean
  showDeleteButton?: boolean
}

const { billing } = strings

export const PaymentMethodCard = ({
  card,
  onSetDefault,
  onDelete,
  onView,
  isSettingDefault = false,
  isDeleting = false,
  showDeleteButton = true
}: PaymentMethodCardProps) => {
  const exp = formatCardExpiry(card.expiryMonth, card.expiryYear)
  const brandLabel = getCardBrandDisplayName(card.brand)

  return (
    <div className="flex items-center justify-between rounded-lg border border-zinc-700 bg-zinc-800/30 p-4">
      <div className="flex items-center gap-4">
        <div className="flex size-12 items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-blue-600">
          <CreditCard className="size-6 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Typography className="text-white">
              •••• •••• •••• {card.last4}
            </Typography>
            {card.isDefault && (
              <span className="rounded-full border border-green-500/30 bg-green-500/20 px-2 py-0.5 text-xs font-medium text-green-400">
                {billing.paymentMethod.defaultBadge}
              </span>
            )}
          </div>
          <Typography variant="extraSmall" className="text-gray-400">
            {brandLabel} ·{' '}
            {billing.paymentMethod.expires.replace('{{exp}}', exp)}
          </Typography>
        </div>
      </div>
      <div className="flex items-center gap-1">
        {!card.isDefault && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-9 text-gray-400 hover:text-white"
            onClick={onSetDefault}
            disabled={isSettingDefault}
            title={billing.paymentMethod.setDefault}
            icon={<Check className="size-4" />}
          />
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9 text-gray-400 hover:text-white"
          onClick={onView}
          title={billing.paymentMethod.view}
          icon={<Eye className="size-4" />}
        />
        {showDeleteButton && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn(
              'size-9 text-gray-400 hover:text-red-400',
              isDeleting && 'opacity-50'
            )}
            onClick={onDelete}
            disabled={isDeleting}
            title={billing.paymentMethod.delete}
            icon={<Trash2 className="size-4" />}
          />
        )}
      </div>
    </div>
  )
}
