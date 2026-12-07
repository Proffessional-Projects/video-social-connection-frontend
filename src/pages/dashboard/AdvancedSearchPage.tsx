import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'

import { DataTable } from '@/components/core/DataTable'
import Typography from '@/components/core/Typography'
import SectionHeader from '@/components/project_components/SectionHeader'
import strings from '@/locales/en.json'
import { AdvancedSearchFiltersComponent } from '@/module/advancedSearch/components/AdvancedSearchFilters'
import { useAdvancedSearchTableColumns } from '@/module/advancedSearch/components/AdvancedSearchTableColumns'
import { useAdvancedSearch } from '@/module/advancedSearch/hooks'
import type {
  AdvancedSearchFilters,
  Creator
} from '@/module/advancedSearch/types'
import { useLoader } from '@/module/loader/LoaderContext.tsx'

const ITEMS_PER_PAGE = 10

const AdvancedSearchPage = () => {
  const { showLoader, hideLoader } = useLoader()
  const [filtersVisible, setFiltersVisible] = useState(true)
  const [hasSearched, setHasSearched] = useState(false)
  const [filters, setFilters] = useState<AdvancedSearchFilters>({
    maxResults: ITEMS_PER_PAGE
  })
  const [page, setPage] = useState(1)

  const handleSearch = useCallback((newFilters: AdvancedSearchFilters) => {
    setFilters((prev) => ({
      ...newFilters,
      maxResults: prev.maxResults ?? ITEMS_PER_PAGE
    }))
    setHasSearched(true)
  }, [])

  const handleClear = useCallback(() => {
    setFilters({ maxResults: ITEMS_PER_PAGE })
    setHasSearched(false)
  }, [])

  // Build filters object for API call with pagination
  const searchFilters = useMemo(
    () => ({
      ...(filters.minSubscribers !== undefined && {
        minSubscribers: filters.minSubscribers
      }),
      ...(filters.maxSubscribers !== undefined && {
        maxSubscribers: filters.maxSubscribers
      }),
      ...(filters.minAvgViews !== undefined && {
        minAvgViews: filters.minAvgViews
      }),
      ...(filters.niche && { niche: filters.niche }),
      ...(filters.minUploadFrequency !== undefined && {
        minUploadFrequency: filters.minUploadFrequency
      }),
      ...(filters.maxUploadFrequency !== undefined && {
        maxUploadFrequency: filters.maxUploadFrequency
      }),
      ...(filters.sortBy && { sortBy: filters.sortBy }),
      maxResults: filters.maxResults ?? ITEMS_PER_PAGE
    }),
    [filters]
  )

  const { data, isLoading } = useAdvancedSearch(searchFilters, {
    enabled: hasSearched
  })

  const handleAnalyze = useCallback((creatorId: string) => {
    // TODO: Navigate to creator analysis page or open modal
    void creatorId
  }, [])

  // Handle row click to open channel URL in new tab
  const handleRowClick = useCallback((creator: Creator) => {
    if (creator.channelUrl) {
      window.open(creator.channelUrl, '_blank', 'noopener,noreferrer')
    }
  }, [])

  // Get columns from the advanced search module
  const columns = useAdvancedSearchTableColumns({ onAnalyze: handleAnalyze })

  // Calculate pagination
  // Use totalFound from API response
  const totalCreators = data?.totalFound ?? 0
  const pageCount = Math.ceil(totalCreators / ITEMS_PER_PAGE)

  // API handles pagination via maxResults
  // For now, we'll use client-side pagination until backend supports page parameter
  const paginatedData = useMemo(() => {
    if (!data?.creators) return []
    const startIndex = (page - 1) * ITEMS_PER_PAGE
    const endIndex = startIndex + ITEMS_PER_PAGE
    return data.creators.slice(startIndex, endIndex)
  }, [data, page])

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1)
  }, [filters])

  // Show/hide loader based on loading state
  useEffect(() => {
    if (isLoading) {
      showLoader({
        message: 'Searching for creators matching your criteria...',
        variant: 'dotStream'
      })
    } else {
      hideLoader()
    }
  }, [isLoading, showLoader, hideLoader])

  return (
    <section className="flex flex-col gap-6">
      {/* Header */}
      <SectionHeader
        title={strings.advancedSearch.header.title}
        subtitle={strings.advancedSearch.header.subtitle}
        icon={<Search className="size-8 text-blue-400" />}
      />

      {/* Search Filters */}
      <div className="relative z-[1000]">
        <AdvancedSearchFiltersComponent
          filtersVisible={filtersVisible}
          onFiltersVisibleChange={setFiltersVisible}
          onSearch={handleSearch}
          onClear={handleClear}
          isLoading={isLoading}
        />
      </div>

      {/* Search Results */}
      <div className="relative z-0 rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between">
          <Typography variant="title" className="font-semibold text-white">
            {strings.advancedSearch.results.title}
          </Typography>
          {isLoading ? (
            <Typography variant="verySmall" className="text-gray-400">
              {strings.advancedSearch.results.loading}
            </Typography>
          ) : (
            <Typography variant="verySmall" className="text-gray-400">
              {strings.advancedSearch.results.creatorsFound.replace(
                '{{count}}',
                String(data?.totalFound ?? 0)
              )}
            </Typography>
          )}
        </div>

        {/* Table */}
        <DataTable
          columns={columns}
          data={paginatedData}
          loading={isLoading}
          page={page}
          setPage={setPage}
          pageCount={pageCount}
          headerContainerClassName="border-b border-zinc-800"
          headerClassName="text-base font-bold text-gray-300"
          onRowClick={handleRowClick}
        />
      </div>
    </section>
  )
}

export default AdvancedSearchPage
