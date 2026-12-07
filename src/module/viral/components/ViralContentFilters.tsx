import { useState } from 'react'
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react'

import SearchBar from '@/components/core/SearchBar'
import Dropdown from '@/components/fields/Dropdown'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import type { PLATFORM } from '@/module/auth/constant'
import NicheMultiSelect from '@/module/viral/components/NicheMultiSelect'

import {
  DURATION_OPTIONS,
  PLATFORM_FILTER_OPTIONS
  // VIRAL_CONTENT_SORT_BY_OPTIONS
} from '../constants'

type ViralContentFiltersProps = {
  platform: PLATFORM | 'all'
  onPlatformChange: (next: PLATFORM | 'all') => void
  search: string
  onSearchChange: (next: string) => void
  duration: string
  onDurationChange: (next: string) => void
  minViews: string
  maxViews: string
  onViewsRangeChange: (min: string, max: string) => void
  niches: string[]
  onNichesChange: (next: string[]) => void
  availableNiches?: string[]
  onOpenFilters?: () => void
  onSearch?: () => void
  onReset?: () => void
  showResetButton?: boolean
}

const ViralContentFilters = ({
  platform,
  onPlatformChange,
  search,
  onSearchChange,
  duration,
  onDurationChange,
  minViews,
  maxViews,
  onViewsRangeChange,
  niches,
  onNichesChange,
  availableNiches = [],
  onOpenFilters,
  onSearch,
  onReset,
  showResetButton = false
}: ViralContentFiltersProps) => {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)

  const parseViewsToMillions = (value: string): number => {
    if (!value) return 0
    const match = value.match(/^(\d+)\s*M/i)
    if (!match) return 0
    return Number.parseInt(match[1], 10)
  }

  const minViewsValue = parseViewsToMillions(minViews)
  const maxViewsValue = parseViewsToMillions(maxViews) || 10

  return (
    <div className="relative z-[1000] rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl 2xl:p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between 2xl:gap-4">
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {PLATFORM_FILTER_OPTIONS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => onPlatformChange(p.value as PLATFORM | 'all')}
                className={cn(
                  'h-8 rounded-lg px-4 text-xs font-medium transition-all 2xl:h-10 2xl:text-sm',
                  platform === p.value
                    ? 'border-2 border-blue-500/30 bg-blue-500/20 text-blue-400'
                    : 'border-2 border-transparent bg-zinc-800/50 text-gray-300 hover:bg-zinc-700/50'
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto lg:shrink-0 lg:justify-end">
          <SearchBar
            value={search}
            setSearchQuery={onSearchChange}
            className="w-full lg:w-[260px]"
          />

          {showResetButton && (
            <Button
              type="button"
              variant="outline"
              className="h-8 rounded-lg border-zinc-700 bg-zinc-800/50 text-gray-300 transition-all hover:border-blue-400/50 hover:bg-zinc-700/50 2xl:h-10"
              icon={<RotateCcw className="size-4" />}
              onClick={onReset}
            >
              {strings.viralContent.filters.reset}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            className="h-8 rounded-lg border-zinc-700 bg-zinc-800/50 text-gray-300 transition-all hover:border-blue-400/50 hover:bg-zinc-700/50 2xl:h-10"
            icon={<SlidersHorizontal className="size-4" />}
            onClick={() => {
              setShowAdvancedFilters((prev) => !prev)
              onOpenFilters?.()
            }}
          >
            {strings.viralContent.filters.filtersButton}
          </Button>
          <Button
            type="button"
            variant="default"
            className="h-8 gap-2 rounded-lg bg-blue-600 text-white transition-all hover:bg-blue-500 md:gap-0 2xl:h-10"
            icon={<Search className="size-4" />}
            onClick={onSearch}
          >
            <span className="block md:hidden">
              {strings.viralContent.filters.search}
            </span>
          </Button>
        </div>
      </div>

      {showAdvancedFilters && (
        <>
          <div className="my-4 h-px bg-zinc-800" />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <NicheMultiSelect
              title={strings.viralContent.filters.niches}
              placeholder={strings.viralContent.filters.selectNiches}
              options={availableNiches}
              value={niches}
              onChange={onNichesChange}
              triggerClassName="h-10"
            />

            <Dropdown
              variant="select"
              title={strings.viralContent.filters.duration}
              options={DURATION_OPTIONS}
              value={duration || null}
              onChange={(v) => onDurationChange(String(v))}
              triggerClassName="h-10"
            />

            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-300">
                {strings.viralContent.filters.minViews}
              </p>
              <div className="flex items-center justify-between text-[11px] text-gray-400 2xl:text-xs">
                <span>
                  {minViewsValue === 0
                    ? strings.viralContent.filters.minViewsOptions.all
                    : `${minViewsValue}M`}
                </span>
                <span>
                  {maxViewsValue >= 10 ? '10M+' : `${maxViewsValue}M`}
                </span>
              </div>
              <Slider
                min={0}
                max={10}
                step={1}
                value={[minViewsValue, maxViewsValue]}
                onValueChange={([nextMin, nextMax]) => {
                  const minLabel = nextMin === 0 ? '' : `${nextMin.toString()}M`
                  const maxLabel = nextMax >= 10 ? '' : `${nextMax.toString()}M`
                  onViewsRangeChange(minLabel, maxLabel)
                }}
              />
            </div>

            {/* <Dropdown
              variant="select"
              title={strings.viralContent.filters.sortBy}
              options={VIRAL_CONTENT_SORT_BY_OPTIONS}
              value={minViews || null}
              onChange={(v) => onMinViewsChange(String(v))}
              triggerClassName="h-10"
            /> */}
          </div>
        </>
      )}
    </div>
  )
}

export default ViralContentFilters
