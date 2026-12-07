import type { CountryData } from 'react-phone-input-2'

import strings from '@/locales/en.json'
import { PLATFORM } from '@/module/auth/constant'
import type {
  DropdownListItem,
  DropdownMenuItemShape,
  DropdownOption
} from '@/module/common/types'

export const USERNAME_REGEX = /^(?![_])[a-zA-Z0-9_]{3,20}(?<![_])$/

export const getLocalStorageItem = <T>(key: string): T | null => {
  const item = localStorage.getItem(key)
  return item ? JSON.parse(item) : null
}

export const setLocalStorageItem = <T>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value))
}

export const removeLocalStorageItem = (key: string) => {
  localStorage.removeItem(key)
}

export const getUserInitials = (fullName?: string | null): string => {
  if (!fullName) return 'U'
  const nameArray = fullName.split(' ')
  const initials = nameArray.map((name) => name.charAt(0)).join('')
  return initials.toUpperCase()
}

// Type guards
const isMenuItemShape = (
  item: DropdownOption | string | DropdownMenuItemShape
): item is DropdownMenuItemShape => {
  return (
    typeof item === 'object' &&
    item !== null &&
    'key' in item &&
    !('value' in item)
  )
}

const isSelectOption = (
  item: DropdownOption | string | DropdownMenuItemShape
): item is DropdownOption | string => {
  return (
    typeof item === 'string' || (typeof item === 'object' && 'value' in item)
  )
}

const normalizeSelectOption = (
  opt: DropdownOption | string,
  index: number
): DropdownListItem => {
  const normalized = typeof opt === 'string' ? { label: opt, value: opt } : opt

  return {
    key: normalized.value ?? `option-${index}`,
    option: normalized
  }
}

const normalizeMenuItem = (
  menuItem: DropdownMenuItemShape
): DropdownListItem => ({
  ...menuItem,
  option: undefined
})

export const normalizeDropdownOptions = (
  options: Array<DropdownOption | string> | DropdownMenuItemShape[],
  isMenu: boolean
): DropdownListItem[] => {
  if (!options) return []

  if (isMenu) {
    return options.filter(isMenuItemShape).map(normalizeMenuItem)
  }

  return options.filter(isSelectOption).map(normalizeSelectOption)
}

export const getSelectedLabel = (
  items: DropdownListItem[],
  value: string | number | null | undefined,
  placeholder?: string,
  fallback: string = 'Select',
  isMenu: boolean = false
): string | undefined => {
  if (isMenu) return undefined
  const match = items.find((item) => item.option?.value === value)
  return match?.label ?? match?.option?.label ?? placeholder ?? fallback
}

export const validatePhoneNumber = (
  phone: string,
  country?: CountryData
): boolean => {
  if (!phone) return false

  if (!country) return true

  // Ensure we have a usable format and dial code
  if (!country.format || !country.dialCode) return true

  const formatLength = country.format.replace(/[^.]/g, '').length
  const normalizedPhone = phone.startsWith('+') ? phone : `+${phone}`
  const isValid =
    normalizedPhone.length === formatLength + 1 &&
    normalizedPhone.startsWith(`+${country.dialCode}`)

  return isValid
}

export const toOptionalInt = (value: unknown) => {
  if (value === undefined || value === null || value === '') {
    return undefined
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined
  }

  if (typeof value === 'string') {
    const n = parseInt(value, 10)
    return Number.isFinite(n) ? n : undefined
  }

  return undefined
}

export type FormatCompactNumberOptions = {
  locale?: string
  maximumFractionDigits?: number
  minimumFractionDigits?: number
}

export function formatCompactNumber(
  value: number,
  {
    locale,
    maximumFractionDigits = 1,
    minimumFractionDigits = 0
  }: FormatCompactNumberOptions = {}
): string {
  if (!Number.isFinite(value)) return String(value)

  // Prefer Intl when available (handles very large ranges + locale rules).
  try {
    return new Intl.NumberFormat(locale, {
      notation: 'compact',
      compactDisplay: 'short',
      maximumFractionDigits,
      minimumFractionDigits
    }).format(value)
  } catch {
    // Fallback for environments without Intl compact support.
    const abs = Math.abs(value)
    const sign = value < 0 ? '-' : ''

    const units = [
      { threshold: 1e12, suffix: 'T' },
      { threshold: 1e9, suffix: 'B' },
      { threshold: 1e6, suffix: 'M' },
      { threshold: 1e3, suffix: 'K' }
    ] as const

    for (const { threshold, suffix } of units) {
      if (abs >= threshold) {
        const scaled = abs / threshold
        const decimals = scaled >= 100 ? 0 : maximumFractionDigits
        const formatted = scaled.toFixed(decimals).replace(/\.0+$/, '')
        return `${sign}${formatted}${suffix}`
      }
    }

    return `${value}`
  }
}

/**
 * Get the display label for a platform
 * @param platform - The platform enum value
 * @returns The localized platform label
 */
export const getPlatformLabel = (platform: PLATFORM): string => {
  const { viralContent } = strings
  switch (platform) {
    case PLATFORM.TIKTOK:
      return viralContent.filters.platform.tiktok
    case PLATFORM.INSTAGRAM:
      return viralContent.filters.platform.instagram
    case PLATFORM.YOUTUBE:
      return viralContent.filters.platform.youtube
    default:
      return platform
  }
}
