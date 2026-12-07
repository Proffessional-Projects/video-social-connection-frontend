import { useRef, useState } from 'react'
import toast from 'react-hot-toast'

import Modal from '@/components/core/Modal'
import { InputField } from '@/components/fields/InputField'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { useAddCard } from '@/module/billing/cards/hooks'
import { isStripeEnabled } from '@/module/billing/stripeConfig'
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js'
import type { StripeCardElement } from '@stripe/stripe-js'

type AddCardModalProps = {
  open: boolean
  onClose: (open: boolean) => void
}

const { billing } = strings

/** CardElement container – matches app input styling */
const cardElementClass = cn(
  'rounded-lg border border-zinc-600 bg-zinc-800/50 p-3 text-gray-200',
  'focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500',
  'transition-colors outline-none'
)

const AddCardFormWithStripe = ({
  onClose
}: {
  onClose: (open: boolean) => void
}) => {
  const stripe = useStripe()
  const elements = useElements()
  const addCardMutation = useAddCard()
  const cardElementRef = useRef<StripeCardElement | null>(null)
  const [cardReady, setCardReady] = useState(false)

  const handleSubmit = async () => {
    if (!stripe || !elements) {
      toast.error('Payment form is still loading')
      return
    }

    const cardElement = cardElementRef.current
    if (!cardElement) {
      toast.error('Please enter your card details first')
      return
    }

    // Step 5: Frontend calls stripe.createPaymentMethod()
    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement
    })

    // Step 6: Handle Stripe validation result
    if (error) {
      toast.error(error.message ?? 'Card validation failed')
      return
    }

    if (!paymentMethod?.id) {
      toast.error('Could not create payment method')
      return
    }

    // Step 7: Send paymentMethod.id to API (POST /stripe/cards)
    // Step 8: Backend attaches payment method to Stripe customer and saves card
    addCardMutation.mutate(
      { paymentMethodId: paymentMethod.id },
      {
        onSuccess: () => {
          cardElement.clear()
          onClose(false)
        }
      }
    )
  }

  return (
    <Modal
      open={true}
      handleCloseModal={(nextOpen) => !nextOpen && onClose(false)}
      title={billing.modals.addCard.title}
      primaryBtnLabel={billing.modals.addCard.submit}
      primaryBtnAction={handleSubmit}
      primaryBtnDisabled={!stripe || !cardReady || addCardMutation.isPending}
      secondaryBtnLabel={billing.modals.addCard.cancel}
      secondaryBtnAction={() => onClose(false)}
      isLoading={addCardMutation.isPending}
    >
      <div className="mt-4">
        <label className="mb-2 block text-sm font-medium text-gray-300">
          Card details
        </label>
        <div className={cardElementClass}>
          <CardElement
            onReady={(el) => {
              cardElementRef.current = el
              setCardReady(true)
            }}
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#e4e4e7',
                  '::placeholder': { color: '#71717a' }
                },
                invalid: { color: '#f87171' }
              }
            }}
          />
        </div>
      </div>
    </Modal>
  )
}

const AddCardFormMock = ({ open, onClose }: AddCardModalProps) => {
  const [paymentMethodId, setPaymentMethodId] = useState('')
  const addCardMutation = useAddCard()

  const handleSubmit = () => {
    const trimmed = paymentMethodId.trim()
    if (!trimmed) {
      toast.error('Enter a payment method ID')
      return
    }
    addCardMutation.mutate(
      { paymentMethodId: trimmed },
      {
        onSuccess: () => {
          setPaymentMethodId('')
          onClose(false)
        }
      }
    )
  }

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) setPaymentMethodId('')
    onClose(nextOpen)
  }

  return (
    <Modal
      open={open}
      handleCloseModal={handleClose}
      title={billing.modals.addCard.title}
      primaryBtnLabel={billing.modals.addCard.submit}
      primaryBtnAction={handleSubmit}
      primaryBtnDisabled={!paymentMethodId.trim()}
      secondaryBtnLabel={billing.modals.addCard.cancel}
      secondaryBtnAction={() => handleClose(false)}
      isLoading={addCardMutation.isPending}
    >
      <div className="mt-4">
        <InputField
          name="paymentMethodId"
          label="Payment Method ID"
          value={paymentMethodId}
          onChange={(e) => setPaymentMethodId(e.target.value)}
          placeholder={billing.modals.addCard.paymentMethodIdPlaceholder}
          labelClassName="text-gray-300"
        />
      </div>
    </Modal>
  )
}

export const AddCardModal = ({ open, onClose }: AddCardModalProps) => {
  if (!open) return null

  if (isStripeEnabled) {
    return <AddCardFormWithStripe onClose={onClose} />
  }

  return <AddCardFormMock open={open} onClose={onClose} />
}
