import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type {
  AddCardRequest,
  CardDocument,
  SetDefaultCardRequest
} from './types'

const USE_MOCK_BILLING =
  String(import.meta.env.VITE_USE_MOCK_AUTH ?? '').toLowerCase() === 'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Mock data for development
let mockCards: CardDocument[] = []

/**
 * Add a new payment method/card.
 * Expects paymentMethodId from stripe.createPaymentMethod() (frontend).
 * Backend attaches the payment method to the Stripe customer and returns saved card.
 */
export const addCard = async (data: AddCardRequest): Promise<CardDocument> => {
  if (USE_MOCK_BILLING) {
    await sleep(600)
    const newCard: CardDocument = {
      _id: `card_${Date.now()}`,
      userId: 'mock_user_id',
      stripePaymentMethodId: data.paymentMethodId,
      last4: '4242',
      brand: 'visa',
      expiryMonth: 12,
      expiryYear: 2025,
      isDefault: mockCards.length === 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    mockCards.push(newCard)
    return newCard
  }

  const response = await axiosInstance.post<{
    data: CardDocument
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_CARDS, data)

  return response.data.data
}

/**
 * Get user's saved cards
 */
export const getCards = async (): Promise<CardDocument[]> => {
  if (USE_MOCK_BILLING) {
    await sleep(200)
    return mockCards
  }

  const response = await axiosInstance.get<{
    data: CardDocument[]
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_CARDS)

  return response.data.data
}

/**
 * Delete a card
 */
export const deleteCard = async (cardId: string): Promise<void> => {
  if (USE_MOCK_BILLING) {
    await sleep(300)
    mockCards = mockCards.filter((card) => card._id !== cardId)
    return
  }

  await axiosInstance.delete(ENDPOINTS.STRIPE_CARD_BY_ID.replace(':id', cardId))
}

/**
 * Set a card as default
 */
export const setDefaultCard = async (
  cardId: string,
  data?: SetDefaultCardRequest
): Promise<CardDocument> => {
  if (USE_MOCK_BILLING) {
    await sleep(300)
    mockCards = mockCards.map((card) => ({
      ...card,
      isDefault: card._id === cardId
    }))
    const updatedCard = mockCards.find((card) => card._id === cardId)
    if (!updatedCard) throw new Error('Card not found')
    return updatedCard
  }

  const response = await axiosInstance.patch<{
    data: CardDocument
    status: number
    message: string
  }>(ENDPOINTS.STRIPE_CARD_SET_DEFAULT.replace(':id', cardId), data ?? {})

  return response.data.data
}
