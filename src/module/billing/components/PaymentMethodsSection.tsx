import { Plus } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import type { CardDocument } from '@/module/billing/cards/types'

import { PaymentMethodCard } from './PaymentMethodCard'

type PaymentMethodsSectionProps = {
  cards: CardDocument[]
  isLoading: boolean
  onAddCard: () => void
  onSetDefault: (cardId: string) => void
  onDelete: (cardId: string) => void
  onView: (card: CardDocument) => void
  cardBeingSetDefault?: string | null
  cardBeingDeleted?: string | null
}

const { billing } = strings

const cardsLoader = (
  <div className="flex flex-col gap-3">
    <div className="h-[72px] animate-pulse rounded-lg bg-zinc-800/50" />
    <div className="h-[72px] animate-pulse rounded-lg bg-zinc-800/50" />
  </div>
)

export const PaymentMethodsSection = ({
  cards,
  isLoading,
  onAddCard,
  onSetDefault,
  onDelete,
  onView,
  cardBeingSetDefault = null,
  cardBeingDeleted = null
}: PaymentMethodsSectionProps) => {
  const emptyFallback = (
    <div className="rounded-lg border border-dashed border-zinc-700 bg-zinc-800/20 p-6 text-center">
      <Typography variant="verySmall" className="text-gray-400">
        {billing.paymentMethod.noCards}
      </Typography>
      <Typography variant="extraSmall" className="mt-1 text-gray-500">
        {billing.paymentMethod.addFirstCard}
      </Typography>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-4 gap-2 border-zinc-700 text-gray-300 hover:bg-zinc-800 hover:text-white"
        onClick={onAddCard}
        icon={<Plus className="size-4" />}
      >
        {billing.paymentMethod.addCard}
      </Button>
    </div>
  )

  return (
    <div className="card-hover rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <Typography variant="subtitle" className="text-white">
          {billing.paymentMethod.title}
        </Typography>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-2 border-zinc-700 text-gray-300 hover:bg-zinc-800 hover:text-white"
          onClick={onAddCard}
          icon={<Plus className="size-4" />}
        >
          {billing.paymentMethod.addCard}
        </Button>
      </div>
      <AsyncListState<CardDocument>
        isLoading={isLoading}
        items={cards}
        loader={cardsLoader}
        emptyFallback={emptyFallback}
      >
        {(items) => (
          <div className="flex flex-col gap-3">
            {items.map((card) => (
              <PaymentMethodCard
                key={card._id}
                card={card}
                onSetDefault={() => onSetDefault(card._id)}
                onDelete={() => onDelete(card._id)}
                onView={() => onView(card)}
                isSettingDefault={cardBeingSetDefault === card._id}
                isDeleting={cardBeingDeleted === card._id}
                showDeleteButton={items.length > 1 && !card.isDefault}
              />
            ))}
          </div>
        )}
      </AsyncListState>
    </div>
  )
}
