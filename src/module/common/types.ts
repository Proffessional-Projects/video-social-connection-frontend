import type { ReactNode } from 'react'

// Standard API Response wrapper
export interface HttpResponse<T> {
  data: T
  status: number
  message: string
}

export interface Pagination {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  hasNextPage: boolean
  hasPrevPage: boolean
  nextPage: number | null
  prevPage: number | null
}

export interface DropdownOption {
  label: string
  value: string | number
  icon?: ReactNode
}

export interface DropdownMenuItemShape {
  key: string | number
  label?: string
  icon?: ReactNode
  badge?: number
  onClick?: () => void
  isDestructive?: boolean
  disabled?: boolean
}

export type DropdownListItem = DropdownMenuItemShape & {
  option?: DropdownOption
  path?: string
}
