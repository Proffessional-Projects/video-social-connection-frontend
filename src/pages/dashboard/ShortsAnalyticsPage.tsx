import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BarChart3, Youtube } from 'lucide-react'

import LineChart from '@/components/core/Chart/LineChart'
import SearchBar from '@/components/core/SearchBar'
import Typography from '@/components/core/Typography'
import SectionHeader from '@/components/project_components/SectionHeader'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import { PLATFORM } from '@/module/auth/constant'
import { POSITION } from '@/module/common/constants/common'
import { formatWeekDate } from '@/module/common/utils/dateTime'
import { useLoader } from '@/module/loader/LoaderContext.tsx'
import OutliersBanner from '@/module/shortsAnalytics/components/OutliersBanner'
import ShortItemList from '@/module/shortsAnalytics/components/ShortItemList'
import ShortsAnalyticsSummaryCard from '@/module/shortsAnalytics/components/ShortsAnalyticsSummaryCard'
import { SHORTS_ANALYTICS_METRICS } from '@/module/shortsAnalytics/constants'
import { useShortsAnalytics } from '@/module/shortsAnalytics/hooks'
import type {
  ShortsAnalyticsOutlierVideo,
  ShortsAnalyticsRecentShort
} from '@/module/shortsAnalytics/types'
import VideoModal from '@/module/viral/components/VideoModal'
import { CONTENT_TYPE } from '@/module/viral/constants'
import type { ViralContentVideo } from '@/module/viral/types'

const ShortsAnalyticsPage = () => {
  const { showLoader, hideLoader } = useLoader()
  const [searchParams] = useSearchParams()
  const channelUrlFromParams = searchParams.get('channelUrl')

  const [channelUrl, setChannelUrl] = useState(channelUrlFromParams)
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(
    channelUrlFromParams ? channelUrlFromParams : null
  )
  const [selectedVideo, setSelectedVideo] = useState<ViralContentVideo | null>(
    null
  )
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)

  const { data, isLoading } = useShortsAnalytics(
    { channelUrl: submittedUrl ?? '' },
    Boolean(submittedUrl)
  )

  // Get performance trend data with actual week dates
  const performanceTrend = data?.performanceTrend || []

  const trendData =
    performanceTrend.length > 0
      ? performanceTrend.map((item) => ({
          week: formatWeekDate(item.week),
          value: item.avgViews,
          videoCount: item.videoCount,
          hasData: item.hasData
        }))
      : (data?.trendPoints ?? []).map((value, i) => ({
          week: strings.shortsAnalytics.trend.weekLabel.replace(
            '{{count}}',
            String(i + 1)
          ),
          value
        }))

  const statusLabel = data?.channel.status
    ? strings.shortsAnalytics.channel.status[data.channel.status]
    : ''

  const outlierDescription = data
    ? strings.shortsAnalytics.outliers.description
        .replace('{{count}}', String(data.outliers.count))
        .replace('{{multiplier}}', String(data.outliers.multiplier))
    : ''

  const metrics = data
    ? SHORTS_ANALYTICS_METRICS.map((m) => ({
        label: strings.shortsAnalytics.metrics[m.key],
        value: data.metrics[m.key]
      }))
    : []

  const isAnalyzed = Boolean(submittedUrl)
  const hasNoData = isAnalyzed && !isLoading && !data

  // Convert ShortsAnalytics video to ViralContentVideo format for modal (raw numbers for correct modal formatting)
  const convertToViralVideo = (
    video: ShortsAnalyticsOutlierVideo | ShortsAnalyticsRecentShort
  ): ViralContentVideo => {
    const now = new Date().toISOString()

    return {
      _id: video.id,
      videoId: video.id,
      platform: PLATFORM.YOUTUBE,
      niches: video.tags || [],
      title: video.title,
      description: '',
      thumbnail: video.thumbnail,
      videoUrl: video.videoUrl || '',
      url: video.videoUrl,
      contentType: CONTENT_TYPE.SHORT,
      views: video.views,
      likes: video.likes,
      shares: 0,
      comments: video.comments ?? 0,
      hashtags: video.tags || [],
      mentions: [],
      category: '',
      fetchedAt: now,
      createdAt: now,
      updatedAt: now
    }
  }

  const handleVideoClick = (
    video: ShortsAnalyticsOutlierVideo | ShortsAnalyticsRecentShort
  ) => {
    setSelectedVideo(convertToViralVideo(video))
    setIsVideoModalOpen(true)
  }

  const handleCloseVideoModal = () => {
    setIsVideoModalOpen(false)
    setSelectedVideo(null)
  }

  // Update channel URL when URL params change
  useEffect(() => {
    if (channelUrlFromParams) {
      setChannelUrl(channelUrlFromParams)
      setSubmittedUrl(channelUrlFromParams)
    }
  }, [channelUrlFromParams])

  // Show/hide loader for analytics (can take time to process)
  useEffect(() => {
    if (isLoading) {
      showLoader({
        message: 'Analyzing channel shorts performance',
        variant: 'infinity'
      })
    } else {
      hideLoader()
    }
  }, [isLoading, showLoader, hideLoader])

  return (
    <section className="mx-auto w-full space-y-4 2xl:space-y-6">
      <SectionHeader
        title={strings.shortsAnalytics.header.title}
        subtitle={strings.shortsAnalytics.header.subtitle}
        icon={<Youtube className="size-8 text-blue-400" />}
      />

      <div className="rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
        <Typography variant="extraSmall" className="mb-3 text-gray-300">
          {strings.shortsAnalytics.form.channelUrlLabel}
        </Typography>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchBar
            value={channelUrl ?? ''}
            setSearchQuery={setChannelUrl}
            disabled={isLoading}
            placeholder={strings.shortsAnalytics.form.channelUrlPlaceholder}
            className="flex-1 [&>div]:h-9 2xl:[&>div]:h-12"
          />
          <Button
            type="button"
            variant="gradient"
            icon={<BarChart3 className="size-4" />}
            iconPosition={POSITION.LEFT}
            isLoading={isLoading}
            onClick={() => setSubmittedUrl(channelUrl)}
            disabled={isLoading}
          >
            {strings.shortsAnalytics.form.analyzeButton}
          </Button>
        </div>
      </div>

      {hasNoData && (
        <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 text-center backdrop-blur-xl">
          <Typography variant="extraSmall" className="text-gray-400">
            {strings.shortsAnalytics.noDataMessage}
          </Typography>
        </div>
      )}

      {isAnalyzed && !hasNoData && (
        <>
          <ShortsAnalyticsSummaryCard
            isLoading={isLoading}
            channelName={data?.channel.name}
            subscribersLabel={data?.channel.subscribersLabel}
            statusLabel={statusLabel}
            metrics={metrics}
          />

          <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
            <Typography
              variant="title"
              className="mb-6 font-semibold text-white"
            >
              {strings.shortsAnalytics.trend.title}
            </Typography>
            <LineChart
              data={trendData}
              xAxisKey="week"
              lineDataKeys={['value']}
              isLoading={isLoading}
              showYAxis={true}
              height={360}
            />
          </div>

          <OutliersBanner
            isLoading={isLoading}
            title={strings.shortsAnalytics.outliers.title}
            description={outlierDescription}
          />

          {/* Outlier Videos */}
          {data?.outlierVideos && data.outlierVideos.length > 0 && (
            <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
              <ShortItemList
                isLoading={isLoading}
                items={data.outlierVideos}
                emptyHeading={strings.shortsAnalytics.outliers.emptyHeading}
                emptyDescription={
                  strings.shortsAnalytics.outliers.emptyDescription
                }
                variant="outlier"
                title={strings.shortsAnalytics.outliers.listTitle}
                onVideoClick={handleVideoClick}
              />
            </div>
          )}

          <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
            <ShortItemList
              isLoading={isLoading}
              items={data?.recentShorts}
              emptyHeading={strings.shortsAnalytics.recent.emptyHeading}
              emptyDescription={strings.shortsAnalytics.recent.emptyDescription}
              variant="recent"
              title={strings.shortsAnalytics.recent.title}
              onVideoClick={handleVideoClick}
            />
          </div>
        </>
      )}

      {/* Video Modal */}
      <VideoModal
        open={isVideoModalOpen}
        onClose={handleCloseVideoModal}
        video={selectedVideo}
      />
    </section>
  )
}

export default ShortsAnalyticsPage
