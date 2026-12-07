import { CARD_BRAND_DISPLAY_NAMES, CardBrand } from './constants'
import type { CardDocument } from './types'

/**
 * Format card number for display (shows only last 4 digits)
 */
export const formatCardNumber = (last4: string): string => {
  return `•••• •••• •••• ${last4}`
}

/**
 * Format card expiry date
 */
export const formatCardExpiry = (month: number, year: number): string => {
  const formattedMonth = String(month).padStart(2, '0')
  const formattedYear = String(year).slice(-2)
  return `${formattedMonth}/${formattedYear}`
}

/**
 * Get display name for card brand
 */
export const getCardBrandDisplayName = (brand: string): string => {
  return CARD_BRAND_DISPLAY_NAMES[brand.toLowerCase() as CardBrand] ?? brand
}

/**
 * Check if card is expired
 */
export const isCardExpired = (month: number, year: number): boolean => {
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  if (year < currentYear) return true
  if (year === currentYear && month < currentMonth) return true
  return false
}

/**
 * Check if card expires soon (within 30 days)
 */
export const isCardExpiringSoon = (month: number, year: number): boolean => {
  if (isCardExpired(month, year)) return false

  const now = new Date()
  const expiryDate = new Date(year, month - 1, 1)
  const daysUntilExpiry = Math.ceil(
    (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  )

  return daysUntilExpiry <= 30
}

/**
 * Get default card from cards array
 */
export const getDefaultCard = (
  cards: CardDocument[]
): CardDocument | undefined => {
  return cards.find((card) => card.isDefault) ?? cards[0]
}
