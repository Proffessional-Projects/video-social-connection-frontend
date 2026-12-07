import { useCallback, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Search, SlidersHorizontal, X } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { FormFieldRenderer } from '@/components/fields/FormFieldRenderer'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { toOptionalInt } from '@/module/common/utils/common'

import {
  ADVANCED_SEARCH_FILTER_FIELDS,
  ADVANCED_SEARCH_FILTER_WATCH_FIELDS,
  ADVANCED_SEARCH_FILTERS_DEFAULT_VALUES
} from '../constants'
import type { AdvancedSearchFilters } from '../types'

interface AdvancedSearchFiltersComponentProps {
  filtersVisible: boolean
  onFiltersVisibleChange: (visible: boolean) => void
  onSearch: (filters: AdvancedSearchFilters) => void
  onClear: () => void
  isLoading?: boolean
}

export const AdvancedSearchFiltersComponent = ({
  filtersVisible,
  onFiltersVisibleChange,
  onSearch,
  onClear,
  isLoading = false
}: AdvancedSearchFiltersComponentProps) => {
  const form = useForm<AdvancedSearchFilters>({
    defaultValues: ADVANCED_SEARCH_FILTERS_DEFAULT_VALUES,
    mode: 'onChange'
  })

  const {
    control,
    formState: { errors },
    reset
  } = form

  // Watch specific fields instead of all fields to avoid infinite loops
  const [
    minSubscribers,
    maxSubscribers,
    minAvgViews,
    niche,
    minUploadFrequency,
    maxUploadFrequency,
    sortBy
  ] = useWatch({
    control,
    name: ADVANCED_SEARCH_FILTER_WATCH_FIELDS
  })

  // Process and return current filter values
  const processFilters = useCallback((): AdvancedSearchFilters => {
    const nextMinSubscribers = toOptionalInt(minSubscribers)
    const nextMaxSubscribers = toOptionalInt(maxSubscribers)
    const nextMinAvgViews = toOptionalInt(minAvgViews)
    const nextMinUploadFreq = toOptionalInt(minUploadFrequency)
    const nextMaxUploadFreq = toOptionalInt(maxUploadFrequency)

    const processedFilters: AdvancedSearchFilters = {}
    if (nextMinSubscribers !== undefined)
      processedFilters.minSubscribers = nextMinSubscribers
    if (nextMaxSubscribers !== undefined)
      processedFilters.maxSubscribers = nextMaxSubscribers
    if (nextMinAvgViews !== undefined)
      processedFilters.minAvgViews = nextMinAvgViews
    if (typeof niche === 'string' && niche) processedFilters.niche = niche
    if (nextMinUploadFreq !== undefined)
      processedFilters.minUploadFrequency = nextMinUploadFreq
    if (nextMaxUploadFreq !== undefined)
      processedFilters.maxUploadFrequency = nextMaxUploadFreq
    if (typeof sortBy === 'string' && sortBy) processedFilters.sortBy = sortBy

    return processedFilters
  }, [
    minSubscribers,
    maxSubscribers,
    minAvgViews,
    niche,
    minUploadFrequency,
    maxUploadFrequency,
    sortBy
  ])

  const negativeNumberMessage =
    strings.advancedSearch.filters.validation.mustBeZeroOrGreater

  // Handle search button click with validation: no negative numbers, max >= min for numeric pairs
  const handleSearch = useCallback(() => {
    const nextMinSubs = toOptionalInt(minSubscribers)
    const nextMaxSubs = toOptionalInt(maxSubscribers)
    const nextMinAvgViews = toOptionalInt(minAvgViews)
    const nextMinFreq = toOptionalInt(minUploadFrequency)
    const nextMaxFreq = toOptionalInt(maxUploadFrequency)

    form.clearErrors()

    if (nextMinSubs !== undefined && nextMinSubs < 0) {
      form.setError('minSubscribers', {
        type: 'manual',
        message: negativeNumberMessage
      })
      return
    }
    if (nextMaxSubs !== undefined && nextMaxSubs < 0) {
      form.setError('maxSubscribers', {
        type: 'manual',
        message: negativeNumberMessage
      })
      return
    }
    if (nextMinAvgViews !== undefined && nextMinAvgViews < 0) {
      form.setError('minAvgViews', {
        type: 'manual',
        message: negativeNumberMessage
      })
      return
    }
    if (nextMinFreq !== undefined && nextMinFreq < 0) {
      form.setError('minUploadFrequency', {
        type: 'manual',
        message: negativeNumberMessage
      })
      return
    }
    if (nextMaxFreq !== undefined && nextMaxFreq < 0) {
      form.setError('maxUploadFrequency', {
        type: 'manual',
        message: negativeNumberMessage
      })
      return
    }

    if (
      nextMinSubs !== undefined &&
      nextMaxSubs !== undefined &&
      nextMaxSubs < nextMinSubs
    ) {
      form.setError('maxSubscribers', {
        type: 'manual',
        message:
          strings.advancedSearch.filters.validation.maxSubscribersLessThanMin
      })
      return
    }
    if (
      nextMinFreq !== undefined &&
      nextMaxFreq !== undefined &&
      nextMaxFreq < nextMinFreq
    ) {
      form.setError('maxUploadFrequency', {
        type: 'manual',
        message:
          strings.advancedSearch.filters.validation.maxUploadFreqLessThanMin
      })
      return
    }

    const processedFilters = processFilters()
    onSearch(processedFilters)
  }, [
    minSubscribers,
    maxSubscribers,
    minAvgViews,
    minUploadFrequency,
    maxUploadFrequency,
    processFilters,
    onSearch,
    form,
    negativeNumberMessage
  ])

  // Handle clear all filters
  const handleClearFilters = useCallback(() => {
    reset(ADVANCED_SEARCH_FILTERS_DEFAULT_VALUES)
    onClear()
  }, [reset, onClear])

  // Check if any filters have been set (different from defaults)
  const hasFiltersSet = useMemo(() => {
    const nextMinSubscribers = toOptionalInt(minSubscribers)
    const nextMaxSubscribers = toOptionalInt(maxSubscribers)
    const nextMinAvgViews = toOptionalInt(minAvgViews)
    const nextMinUploadFreq = toOptionalInt(minUploadFrequency)
    const nextMaxUploadFreq = toOptionalInt(maxUploadFrequency)
    const defaultFilters = ADVANCED_SEARCH_FILTERS_DEFAULT_VALUES

    return (
      (nextMinSubscribers !== undefined &&
        nextMinSubscribers !== defaultFilters.minSubscribers) ||
      (nextMaxSubscribers !== undefined &&
        nextMaxSubscribers !== defaultFilters.maxSubscribers) ||
      (nextMinAvgViews !== undefined &&
        nextMinAvgViews !== defaultFilters.minAvgViews) ||
      (typeof niche === 'string' && niche && niche !== defaultFilters.niche) ||
      (nextMinUploadFreq !== undefined &&
        nextMinUploadFreq !== defaultFilters.minUploadFrequency) ||
      (nextMaxUploadFreq !== undefined &&
        nextMaxUploadFreq !== defaultFilters.maxUploadFrequency) ||
      (typeof sortBy === 'string' && sortBy && sortBy !== defaultFilters.sortBy)
    )
  }, [
    minSubscribers,
    maxSubscribers,
    minAvgViews,
    niche,
    minUploadFrequency,
    maxUploadFrequency,
    sortBy
  ])

  if (!filtersVisible) {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => onFiltersVisibleChange(true)}
        className="h-9 w-fit rounded-xl border-zinc-700 bg-zinc-800/50 px-4 text-sm text-gray-300 transition-all hover:border-blue-400/50 hover:bg-zinc-700/50"
        icon={<SlidersHorizontal className="size-4" />}
      >
        {strings.advancedSearch.filters.showFilters}
      </Button>
    )
  }

  return (
    <div className="relative z-[1000] rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Typography variant="subtitle" className="font-semibold text-white">
          {strings.advancedSearch.filters.title}
        </Typography>
        <div className="flex items-center justify-end gap-2">
          {hasFiltersSet && (
            <Button
              size="sm"
              type="button"
              variant="outline"
              onClick={handleClearFilters}
              disabled={isLoading}
              className="gap-0 border-zinc-700 bg-zinc-800/50 text-gray-300 transition-all hover:border-blue-400/50 hover:bg-zinc-700/50 sm:gap-2"
              icon={<X className="size-4" />}
            >
              <span className="hidden sm:inline-block">
                {strings.advancedSearch.filters.clearAll}
              </span>
            </Button>
          )}
          <Button
            size="sm"
            type="button"
            variant="gradient"
            onClick={handleSearch}
            disabled={isLoading}
            isLoading={isLoading}
            className="gap-0 sm:gap-2"
            icon={<Search className="size-4" />}
          >
            <span className="hidden sm:inline-block">
              {strings.advancedSearch.filters.search}
            </span>
          </Button>
          <Button
            size="sm"
            type="button"
            variant="outline"
            onClick={() => onFiltersVisibleChange(false)}
            className="gap-0 border-zinc-700 bg-zinc-800/50 text-gray-300 transition-all hover:border-blue-400/50 hover:bg-zinc-700/50 sm:gap-2"
            icon={<SlidersHorizontal className="size-4" />}
          >
            <span className="hidden sm:inline-block">
              {strings.advancedSearch.filters.hideFilters}
            </span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {ADVANCED_SEARCH_FILTER_FIELDS.map((config) => (
          <FormFieldRenderer
            key={config.name}
            config={{
              ...config,
              disabled: isLoading
            }}
            control={control}
            errors={errors}
            form={form}
          />
        ))}
      </div>
    </div>
  )
}
