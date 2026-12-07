import { useEffect, useMemo, useRef, useState } from 'react'
import { TrendingUp } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import Modal from '@/components/core/Modal'
import PaginationWrapper from '@/components/core/Pagination'
import Typography from '@/components/core/Typography'
import SectionHeader from '@/components/project_components/SectionHeader'
import strings from '@/locales/en.json'
import type { PLATFORM } from '@/module/auth/constant'
import { useAuthStore } from '@/module/auth/store'
import { useLoader } from '@/module/loader/LoaderContext.tsx'
import NicheSelectionGrid from '@/module/onboarding/components/NicheSelectionGrid'
import { useGetAvailableNiches, useSaveNiches } from '@/module/onboarding/hooks'
import VideoModal from '@/module/viral/components/VideoModal'
import ViralContentFilters from '@/module/viral/components/ViralContentFilters'
import ViralVideoCard from '@/module/viral/components/ViralVideoCard'
import ViralVideoCardSkeleton from '@/module/viral/components/ViralVideoCardSkeleton'
import {
  VIRAL_CONTENT_SORT_BY,
  VIRAL_TREND_MODE
} from '@/module/viral/constants'
import { useViralContent } from '@/module/viral/hooks'
import type { ContentFiltersDto, ViralContentVideo } from '@/module/viral/types'
import { formatDuration, formatNumber } from '@/module/viral/utils'

const { viralContent, onboarding } = strings

const ViralContentPage = () => {
  const { showLoader, hideLoader } = useLoader()
  const { authStorage } = useAuthStore()
  const userNiches = authStorage?.user?.contentNiches

  const [platform, setPlatform] = useState<PLATFORM | 'all'>('all')
  const [search, setSearch] = useState('')
  const [duration, setDuration] = useState('')
  const [minViews, setMinViews] = useState('')
  const [maxViews, setMaxViews] = useState('')
  const [niches, setNiches] = useState<string[]>(userNiches ?? [])
  const selectedNichesSet = useMemo(() => new Set(niches), [niches])
  const [selectedVideo, setSelectedVideo] = useState<ViralContentVideo | null>(
    null
  )
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)
  const [isNicheModalOpen, setIsNicheModalOpen] = useState(false)

  const getAvailableNichesMutation = useGetAvailableNiches()
  const saveNichesMutation = useSaveNiches()
  const [availableNiches, setAvailableNiches] = useState<string[]>([])

  const hasSyncedNichesFromAuth = useRef(false)
  const hadUserNichesOnMount = useRef(Boolean(userNiches?.length))
  useEffect(() => {
    if (hadUserNichesOnMount.current) return
    if (
      userNiches &&
      userNiches.length > 0 &&
      niches.length === 0 &&
      !hasSyncedNichesFromAuth.current
    ) {
      hasSyncedNichesFromAuth.current = true
      setNiches(userNiches)
    }
  }, [userNiches, niches.length])

  useEffect(() => {
    if (niches.length === 0 && (userNiches?.length ?? 0) === 0) {
      setIsNicheModalOpen(true)
    }
  }, [niches, userNiches])

  const [appliedFilters, setAppliedFilters] =
    useState<ContentFiltersDto | null>(null)
  const didInitialSearch = useRef(false)

  useEffect(() => {
    if (
      niches.length > 0 &&
      appliedFilters === null &&
      !didInitialSearch.current
    ) {
      didInitialSearch.current = true
      setAppliedFilters({
        timeframe: VIRAL_TREND_MODE.WEEKLY,
        platform: undefined,
        sortBy: VIRAL_CONTENT_SORT_BY.VIEWS,
        search: undefined,
        duration: undefined,
        minViews: undefined,
        maxViews: undefined,
        niches,
        page: 1
      })
    }
  }, [niches, appliedFilters])

  const buildAppliedFilters = (pageNum: number): ContentFiltersDto => ({
    timeframe: VIRAL_TREND_MODE.WEEKLY,
    platform: platform === 'all' ? undefined : platform,
    sortBy: VIRAL_CONTENT_SORT_BY.VIEWS,
    search: search.trim() || undefined,
    duration: duration || undefined,
    minViews: minViews || undefined,
    maxViews: maxViews || undefined,
    niches: niches.length > 0 ? niches : undefined,
    page: pageNum
  })

  const hasSelectedNiches = niches.length > 0
  const DEFAULT_QUERY_FILTERS: ContentFiltersDto = useMemo(
    () => ({
      timeframe: VIRAL_TREND_MODE.WEEKLY,
      sortBy: VIRAL_CONTENT_SORT_BY.VIEWS,
      page: 1,
      niches: []
    }),
    []
  )
  const queryFilters = appliedFilters ?? DEFAULT_QUERY_FILTERS
  const { data, isLoading } = useViralContent(queryFilters, {
    enabled: hasSelectedNiches && appliedFilters !== null
  })

  const videos = data?.videos ?? []
  const pagination = data?.pagination

  const handleVideoClick = (video: ViralContentVideo) => {
    setSelectedVideo(video)
    setIsVideoModalOpen(true)
  }

  const handleCloseVideoModal = () => {
    setIsVideoModalOpen(false)
    setSelectedVideo(null)
  }

  const handlePageChange = (newPage: number) => {
    setAppliedFilters((prev) => (prev ? { ...prev, page: newPage } : null))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSearch = () => {
    setAppliedFilters(buildAppliedFilters(1))
  }

  const hasFiltersChanged = useMemo(() => {
    const defaultNiches = userNiches ?? []
    const defaultSet = new Set(defaultNiches)
    const currentSet = new Set(niches)
    const nichesEqual =
      defaultSet.size === currentSet.size &&
      [...defaultSet].every((n) => currentSet.has(n))
    const searchTrimmed = (search ?? '').trim()
    const durationVal = (duration ?? '').trim()
    const minViewsVal = (minViews ?? '').trim()
    const maxViewsVal = (maxViews ?? '').trim()
    return (
      (platform ?? 'all') !== 'all' ||
      searchTrimmed !== '' ||
      durationVal !== '' ||
      minViewsVal !== '' ||
      maxViewsVal !== '' ||
      !nichesEqual
    )
  }, [platform, search, duration, minViews, maxViews, niches, userNiches])

  const handleResetFilters = () => {
    setPlatform('all')
    setSearch('')
    setDuration('')
    setMinViews('')
    setMaxViews('')
    setNiches(userNiches ?? [])
    setAppliedFilters(null)
  }

  const handleToggleNiche = (niche: string) => {
    setNiches((prev) => {
      const next = new Set(prev)
      if (next.has(niche)) next.delete(niche)
      else next.add(niche)
      return Array.from(next)
    })
  }

  const handleContinueNicheSelection = async () => {
    if (selectedNichesSet.size > 0) {
      await saveNichesMutation.mutateAsync({
        niches: Array.from(selectedNichesSet)
      })
      setIsNicheModalOpen(false)
    }
  }

  const handleCloseNicheModal = (open: boolean) => {
    if (!open && saveNichesMutation.isPending) return
    setIsNicheModalOpen(open)
  }

  useEffect(() => {
    const fetchNiches = async () => {
      const nichesData = await getAvailableNichesMutation.mutateAsync()
      setAvailableNiches(nichesData)
    }
    fetchNiches()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (isLoading) {
      showLoader({
        message: 'Finding trending viral content for you...',
        variant: 'ring'
      })
    } else {
      hideLoader()
    }
  }, [isLoading, showLoader, hideLoader])

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6">
      <SectionHeader
        title={viralContent.header.title}
        subtitle={viralContent.header.subtitle}
        icon={<TrendingUp className="size-6 text-blue-400 2xl:size-8" />}
      />

      <ViralContentFilters
        platform={platform}
        onPlatformChange={setPlatform}
        search={search}
        onSearchChange={setSearch}
        duration={duration}
        onDurationChange={setDuration}
        minViews={minViews}
        maxViews={maxViews}
        onViewsRangeChange={(min, max) => {
          setMinViews(min)
          setMaxViews(max)
        }}
        niches={niches}
        onNichesChange={setNiches}
        availableNiches={availableNiches}
        onSearch={handleSearch}
        onReset={handleResetFilters}
        showResetButton={hasFiltersChanged}
      />

      {appliedFilters !== null && (
        <div className="flex items-center justify-between">
          <Typography variant="verySmall" className="text-gray-400">
            {pagination
              ? `Showing ${(pagination.currentPage - 1) * pagination.itemsPerPage + 1}-${Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of ${pagination.totalItems} videos`
              : viralContent.meta.showingCount.replace(
                  '{{count}}',
                  videos.length.toString()
                )}
          </Typography>
          {pagination && (
            <Typography variant="verySmall" className="text-gray-400">
              Page {pagination.currentPage} of {pagination.totalPages}
            </Typography>
          )}
        </div>
      )}

      <AsyncListState<ViralContentVideo>
        isLoading={isLoading}
        items={videos}
        emptyHeading={
          appliedFilters === null
            ? (viralContent.searchCta?.heading ?? viralContent.empty.heading)
            : viralContent.empty.heading
        }
        emptyDescription={
          appliedFilters === null
            ? (viralContent.searchCta?.description ??
              viralContent.empty.description)
            : viralContent.empty.description
        }
        loader={
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <ViralVideoCardSkeleton key={idx} />
            ))}
          </div>
        }
      >
        {(items) => (
          <>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {items.map((video) => (
                <ViralVideoCard
                  key={video._id}
                  duration={formatDuration(video.duration)}
                  platform={video.platform}
                  title={video.title}
                  hashtags={video.hashtags}
                  views={formatNumber(video.views)}
                  likes={formatNumber(video.likes)}
                  thumbnail={video.thumbnail}
                  videoUrl={video.videoUrl ?? video.url ?? ''}
                  videoId={video.videoId}
                  isSaved={video.isSaved}
                  tagClassName="line-clamp-1"
                  onOpen={() => handleVideoClick(video)}
                />
              ))}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="pt-6">
                <PaginationWrapper
                  currentPage={pagination.currentPage}
                  totalPages={pagination.totalPages}
                  onPageChange={handlePageChange}
                  maxVisiblePages={3}
                />
              </div>
            )}
          </>
        )}
      </AsyncListState>

      <VideoModal
        open={isVideoModalOpen}
        onClose={handleCloseVideoModal}
        video={selectedVideo}
      />

      <Modal
        open={isNicheModalOpen}
        handleCloseModal={handleCloseNicheModal}
        title={onboarding.step1.title}
        disableOutsideClick={true}
        contentClassName="max-h-[90vh] w-[95vw] max-w-2xl overflow-y-auto border-zinc-800 bg-zinc-900"
        primaryBtnLabel={onboarding.step1.continue}
        primaryBtnAction={handleContinueNicheSelection}
        primaryBtnDisabled={
          selectedNichesSet.size === 0 || saveNichesMutation.isPending
        }
        isLoading={saveNichesMutation.isPending}
      >
        <div className="mt-5">
          <NicheSelectionGrid
            niches={availableNiches}
            selectedNiches={selectedNichesSet}
            isLoading={getAvailableNichesMutation.isPending}
            onToggleNiche={handleToggleNiche}
          />
        </div>
      </Modal>
    </section>
  )
}

export default ViralContentPage
