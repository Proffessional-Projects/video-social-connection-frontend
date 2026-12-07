import { type ChangeEvent, useRef } from 'react'
import { Search, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'

interface SearchBarProps {
  value: string
  setSearchQuery: (value: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

const { common } = strings

const SearchBar = ({
  value,
  setSearchQuery,
  placeholder,
  className,
  disabled = false
}: SearchBarProps) => {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (disabled) return
    setSearchQuery(event.target.value)
  }

  const handleClear = () => {
    setSearchQuery('')
    inputRef.current?.focus()
  }

  return (
    <div className={cn('group relative', className)}>
      <div className="flex h-9 items-center justify-center overflow-hidden rounded-xl border border-zinc-700 bg-black/40 px-3 transition-all focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-400/20">
        <Search className="mr-1 size-5 text-gray-500 transition-colors group-focus-within:text-blue-400" />

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder ?? common.searchPlaceholder}
          disabled={disabled}
          aria-disabled={disabled}
          className="w-full border-none bg-transparent p-0 text-xs text-white placeholder:text-gray-500 focus:border-none focus:outline-none focus-visible:ring-0 2xl:text-sm"
        />

        {value && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="ml-1 rounded p-1 transition-colors duration-200 hover:bg-zinc-700/50"
            aria-label="Clear search"
          >
            <X className="size-3 text-gray-400" />
          </button>
        )}
      </div>
    </div>
  )
}

export default SearchBar
