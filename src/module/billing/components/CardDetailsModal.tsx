import Modal from '@/components/core/Modal'
import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'
import type { CardDocument } from '@/module/billing/cards/types'
import {
  formatCardExpiry,
  getCardBrandDisplayName
} from '@/module/billing/cards/utils'

type CardDetailsModalProps = {
  open: boolean
  onClose: (open: boolean) => void
  card: CardDocument | null
}

const { billing } = strings

export const CardDetailsModal = ({
  open,
  onClose,
  card
}: CardDetailsModalProps) => {
  if (!card) return null

  const exp = formatCardExpiry(card.expiryMonth, card.expiryYear)
  const brandLabel = getCardBrandDisplayName(card.brand)

  return (
    <Modal
      open={open}
      handleCloseModal={onClose}
      title={billing.paymentMethod.view}
      primaryBtnLabel={undefined}
      secondaryBtnLabel={billing.modals.addCard.cancel}
      secondaryBtnAction={() => onClose(false)}
    >
      <div className="mt-4 space-y-3">
        <div>
          <Typography variant="extraSmall" className="text-gray-400">
            Card number
          </Typography>
          <Typography className="text-white">
            •••• •••• •••• {card.last4}
          </Typography>
        </div>
        <div>
          <Typography variant="extraSmall" className="text-gray-400">
            Brand
          </Typography>
          <Typography className="text-white">{brandLabel}</Typography>
        </div>
        <div>
          <Typography variant="extraSmall" className="text-gray-400">
            Expires
          </Typography>
          <Typography className="text-white">{exp}</Typography>
        </div>
        <div>
          <Typography variant="extraSmall" className="text-gray-400">
            Default
          </Typography>
          <Typography className="text-white">
            {card.isDefault ? billing.paymentMethod.defaultBadge : 'No'}
          </Typography>
        </div>
      </div>
    </Modal>
  )
}
