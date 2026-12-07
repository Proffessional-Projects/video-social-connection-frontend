import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { type FieldErrors } from 'react-hook-form'
import { ChevronDown } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { ALIGNMENT, SIDE_DIRECTION } from '@/module/common/constants/common'
import type {
  DropdownListItem,
  DropdownMenuItemShape,
  DropdownOption
} from '@/module/common/types'
import {
  getSelectedLabel,
  normalizeDropdownOptions
} from '@/module/common/utils/common'

const { common } = strings

interface SharedProps {
  header?: ReactNode
  align?: ALIGNMENT
  side?: SIDE_DIRECTION
  menuClassName?: string
  menuItemClassName?: string
}

interface DropdownProps extends SharedProps {
  variant?: 'select' | 'menu'
  name?: string
  title?: string
  placeholder?: string
  options: Array<DropdownOption | string> | DropdownMenuItemShape[]
  multiple?: boolean
  value?: string | number | Array<string | number> | null
  onChange?: (value: string | number | Array<string | number>) => void
  prefixIcon?: ReactNode
  trigger?: ReactNode
  errors?: FieldErrors
  disabled?: boolean
  isRequired?: boolean
  titleClassName?: string
  triggerClassName?: string
  chevronClassName?: string
  selectedValueClassName?: string
}

const Dropdown = ({
  variant = 'select',
  align = ALIGNMENT.START,
  menuClassName,
  menuItemClassName,
  header,
  name,
  title,
  titleClassName,
  options,
  multiple = false,
  value,
  onChange,
  placeholder,
  triggerClassName,
  disabled,
  isRequired,
  selectedValueClassName,
  chevronClassName,
  prefixIcon,
  errors,
  trigger
}: DropdownProps) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const isMenu = variant === 'menu'
  const isMultiSelect = !isMenu && multiple

  const singleValue = useMemo(() => {
    return Array.isArray(value) ? value[0] : value
  }, [value])

  const selectedValues = useMemo<Array<string | number>>(() => {
    if (!isMultiSelect) return []
    return Array.isArray(value)
      ? value.filter((v) => v !== null && v !== undefined)
      : []
  }, [isMultiSelect, value])

  // Build item list
  const items = useMemo<DropdownListItem[]>(() => {
    return normalizeDropdownOptions(options, isMenu)
  }, [isMenu, options])

  // Selected label
  const selectedLabel = useMemo(() => {
    if (isMultiSelect) {
      if (!selectedValues.length) return placeholder ?? common.select
      const [firstValue] = selectedValues
      const firstLabel =
        items.find((i) => i.option?.value === firstValue)?.option?.label ??
        String(firstValue)
      const remainingCount = selectedValues.length - 1

      return remainingCount > 0
        ? `${firstLabel} +${remainingCount}`
        : firstLabel
    }
    return getSelectedLabel(
      items,
      singleValue,
      placeholder,
      common.select,
      isMenu
    )
  }, [isMenu, isMultiSelect, items, placeholder, selectedValues, singleValue])

  const close = useCallback(() => setOpen(false), [])
  const toggleOpen = useCallback(() => {
    if (disabled) return
    setOpen((o) => !o)
  }, [disabled])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node
      const inContainer = containerRef.current?.contains(target)
      const inMenu = menuRef.current?.contains(target)
      if (!inContainer && !inMenu) close()
    }

    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [close, open])

  const handleSelect = useCallback(
    (item: DropdownListItem) => {
      if (item.disabled) return

      if (isMenu) {
        item.onClick?.()
        close()
        return
      }

      if (!item.option) return

      if (isMultiSelect) {
        const next = new Set(selectedValues)
        if (next.has(item.option.value)) next.delete(item.option.value)
        else next.add(item.option.value)
        onChange?.(Array.from(next))
        return
      }

      onChange?.(item.option.value)
      close()
    },
    [close, isMenu, isMultiSelect, onChange, selectedValues]
  )

  const renderedTrigger = useMemo(() => {
    if (isMenu) {
      return (
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          onClick={toggleOpen}
          className={cn(
            'inline-flex items-center justify-center rounded-md outline-none disabled:pointer-events-none disabled:opacity-50',
            triggerClassName
          )}
        >
          {trigger}
        </button>
      )
    }

    return (
      <div className="relative w-full">
        {prefixIcon && (
          <div className="pointer-events-none absolute inset-y-0 left-3 z-10 flex items-center">
            {prefixIcon}
          </div>
        )}

        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          onClick={toggleOpen}
          className={cn(
            'flex h-9 w-full items-center justify-between rounded-lg border border-zinc-700 bg-black/40 p-2 text-xs focus-visible:border-blue-400 focus-visible:ring-2 focus-visible:ring-blue-400/20 disabled:pointer-events-none disabled:opacity-50 2xl:text-sm',
            { 'pl-10': prefixIcon },
            triggerClassName
          )}
        >
          <Typography
            variant="verySmall"
            className={cn(
              'text-white',
              {
                'text-gray-500': isMultiSelect
                  ? selectedValues.length === 0
                  : !value
              },
              selectedValueClassName
            )}
          >
            {selectedLabel}
          </Typography>

          <ChevronDown
            className={cn('ml-2 size-3 text-gray-400', chevronClassName)}
          />
        </button>
      </div>
    )
  }, [
    chevronClassName,
    disabled,
    isMenu,
    isMultiSelect,
    prefixIcon,
    selectedLabel,
    selectedValueClassName,
    selectedValues.length,
    toggleOpen,
    trigger,
    triggerClassName,
    value
  ])

  const menuPositionClass = useMemo(() => {
    if (isMenu) {
      switch (align) {
        case ALIGNMENT.CENTER:
          return 'left-1/2 right-auto w-max min-w-max -translate-x-1/2'
        case ALIGNMENT.END:
          return 'left-auto right-0 w-max min-w-max'
        default:
          return 'left-0 right-auto w-max min-w-max'
      }
    }
    return 'inset-x-0'
  }, [align, isMenu])

  const renderedMenu = useMemo(() => {
    if (!open) return null

    return (
      <div
        ref={menuRef}
        className={cn(
          'absolute top-full z-[99999] mt-1 flex max-h-[200px] flex-col gap-1 overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-xs shadow-xl 2xl:text-sm',
          menuPositionClass,
          menuClassName
        )}
        role="listbox"
      >
        {header}

        {!items.length ? (
          <div className="flex items-center justify-center py-3">
            <Typography
              variant="verySmall"
              className="text-center text-gray-400"
            >
              {common.noOptionsAvailable}
            </Typography>
          </div>
        ) : (
          items.map((item) => {
            const label = item.label ?? item.option?.label ?? ''
            const icon = item.icon ?? item.option?.icon
            const isSelected = Boolean(
              !isMenu &&
                item.option &&
                (isMultiSelect
                  ? selectedValues.includes(item.option.value)
                  : singleValue === item.option.value)
            )

            let rightAdornment: ReactNode = null
            if (isMultiSelect) {
              rightAdornment = (
                <span
                  className={cn(
                    'ml-auto text-xs font-semibold',
                    isSelected ? 'text-primary' : 'text-transparent'
                  )}
                >
                  ✓
                </span>
              )
            } else if (item.badge != null) {
              rightAdornment = (
                <span className="ml-auto flex size-5 items-center justify-center rounded-full bg-secondary text-xs font-medium text-primary">
                  {item.badge}
                </span>
              )
            }

            return (
              <button
                key={item.key}
                type="button"
                disabled={item.disabled}
                onClick={() => handleSelect(item)}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-left',
                  {
                    'bg-blue-500/20 text-blue-400': isSelected,
                    'text-white hover:bg-zinc-800':
                      !isSelected && !item.isDestructive,
                    'text-destructive hover:bg-destructive/10':
                      item.isDestructive,
                    'cursor-not-allowed opacity-50': item.disabled
                  },
                  menuItemClassName
                )}
              >
                <Typography variant="verySmall" className="flex items-center">
                  {icon && <span className="mr-2">{icon}</span>}
                  {label}
                </Typography>

                {rightAdornment}
              </button>
            )
          })
        )}
      </div>
    )
  }, [
    handleSelect,
    header,
    isMenu,
    isMultiSelect,
    items,
    menuPositionClass,
    menuClassName,
    menuItemClassName,
    open,
    selectedValues,
    singleValue
  ])

  // Component render
  return (
    <div className="w-full" ref={containerRef}>
      {!isMenu && title && (
        <Typography
          variant="verySmall"
          className={cn('mb-2 text-gray-300', titleClassName)}
        >
          {title} {isRequired && <span className="text-destructive">*</span>}
        </Typography>
      )}

      <div className={cn('relative w-full', open && 'z-[100000]')}>
        {renderedTrigger}
        {renderedMenu}
      </div>

      {name && errors?.[name]?.message && (
        <Typography variant="verySmall" className="mt-1 text-destructive">
          {String(errors[name]?.message)}
        </Typography>
      )}
    </div>
  )
}

export default Dropdown
