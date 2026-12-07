import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'

type NicheMultiSelectProps = {
  title?: string
  placeholder?: string
  options: string[]
  value: string[]
  onChange: (value: string[]) => void
  triggerClassName?: string
  titleClassName?: string
}

const NicheMultiSelect = ({
  title,
  placeholder = 'Select',
  options,
  value,
  onChange,
  triggerClassName,
  titleClassName
}: NicheMultiSelectProps) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const selectedSet = new Set(value)
  let label = placeholder
  if (value.length === 1) {
    const [first] = value
    label = first
  } else if (value.length > 1) {
    const [first] = value
    label = `${first} +${value.length - 1}`
  }

  const handleToggle = (option: string) => {
    const next = selectedSet.has(option)
      ? value.filter((v) => v !== option)
      : [...value, option]
    onChange(next)
  }

  return (
    <div
      className={cn('w-full', open && 'relative z-[100001]')}
      ref={containerRef}
    >
      {title && (
        <Typography
          variant="verySmall"
          className={cn('mb-2 text-gray-300', titleClassName)}
        >
          {title}
        </Typography>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex h-9 w-full items-center justify-between rounded-lg border border-zinc-700 bg-black/40 p-2 text-xs transition-all focus-visible:border-blue-400 focus-visible:ring-2 focus-visible:ring-blue-400/20 2xl:text-sm',
          value.length === 0 && 'text-gray-500',
          triggerClassName
        )}
      >
        <Typography variant="verySmall" className="text-white">
          {label}
        </Typography>
        <ChevronDown className="ml-2 size-3 text-gray-400" />
      </button>
      {open && (
        <div
          className="absolute inset-x-0 z-[100001] mt-1 max-h-[200px] w-full overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-xs shadow-xl 2xl:text-sm"
          role="listbox"
        >
          {options.length === 0 ? (
            <Typography
              variant="verySmall"
              className="py-2 text-center text-gray-400"
            >
              No options available
            </Typography>
          ) : (
            options.map((option) => {
              const isSelected = selectedSet.has(option)
              return (
                <button
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleToggle(option)}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between rounded-xl px-2 py-1.5 text-left transition-colors',
                    isSelected
                      ? 'bg-blue-500/20 text-blue-400'
                      : 'text-white hover:bg-zinc-800'
                  )}
                >
                  {option}
                  {isSelected && <span className="text-xs">✓</span>}
                </button>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}

export default NicheMultiSelect
