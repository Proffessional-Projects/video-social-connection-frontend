import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

import { formatDuration, formatNumber } from '@/module/viral/utils'

import { CHANNEL_STATUS } from './constants'
import type {
  ChannelAnalysisData,
  ShortsAnalyticsChannelStatus,
  ShortsAnalyticsOutlierVideo,
  ShortsAnalyticsRecentShort,
  ShortsAnalyticsResponse
} from './types'

// Extend dayjs with relativeTime plugin
dayjs.extend(relativeTime)

/**
 * Formats subscriber count to a readable string
 * @param subscribers - Subscriber count
 * @returns Formatted string (e.g., "1.5M subscribers", "850K subscribers")
 */
const formatSubscribers = (subscribers: number): string => {
  const formatted = formatNumber(subscribers)
  return `${formatted} subscribers`
}

/**
 * Determines channel status based on isGrowing flag
 * @param isGrowing - Growth indicator from API
 * @returns Channel status
 */
const getChannelStatus = (isGrowing: boolean): ShortsAnalyticsChannelStatus => {
  return isGrowing ? CHANNEL_STATUS.GROWING : CHANNEL_STATUS.STABLE
}

/**
 * Transforms outlier video to UI format
 */
const transformOutlierVideo = (
  video: import('./types').OutlierVideo,
  avgViews: number
): ShortsAnalyticsOutlierVideo => ({
  id: video.videoId,
  title: video.title,
  thumbnail: video.thumbnail,
  views: video.views,
  likes: video.likes,
  comments: video.comments,
  duration: formatDuration(video.duration),
  age: dayjs(video.publishedAt).fromNow(),
  score: calculateScore(video.views, avgViews),
  isOutlier: video.isOutlier,
  videoUrl: video.videoUrl,
  tags: video.tags
})

/**
 * Calculates a performance score (0-100) based on views relative to average
 * @param views - Video views
 * @param avgViews - Average views
 * @returns Score from 0-100
 */
const calculateScore = (views: number, avgViews: number): number => {
  if (avgViews === 0) return 0
  const ratio = views / avgViews
  // Cap at 200% of average = 100 score
  const score = Math.min(ratio * 50, 100)
  return Math.round(score)
}

/**
 * Transforms API response to UI format
 * @param data - Channel analysis data from API
 * @returns Transformed response for UI
 */
export const transformChannelAnalysis = (
  data: ChannelAnalysisData
): ShortsAnalyticsResponse => {
  // Transform channel info
  const channel = {
    name: data.channelName,
    subscribersLabel: formatSubscribers(data.subscribers),
    status: getChannelStatus(data.isGrowing)
  }

  // Transform metrics
  const metrics = {
    totalShorts: data.totalRecentShorts.toString(),
    averageViews: formatNumber(data.avgViews),
    uploadFrequency: data.uploadFrequency,
    totalViews: formatNumber(data.totalViews)
  }

  // Transform trend points (extract avgViews from performanceTrend)
  const trendPoints = data.performanceTrend.map((item) => item.avgViews)

  // Calculate outliers info
  const outlierCount = data.outlierVideos.filter((v) => v.isOutlier).length
  // Calculate multiplier based on average views of outliers vs overall average
  const outlierViews = data.outlierVideos
    .filter((v) => v.isOutlier)
    .map((v) => v.views)
  const avgOutlierViews =
    outlierViews.length > 0
      ? outlierViews.reduce((sum, v) => sum + v, 0) / outlierViews.length
      : 0
  const multiplier =
    data.avgViews > 0
      ? Math.round((avgOutlierViews / data.avgViews) * 10) / 10
      : 0

  const outliers = {
    count: outlierCount,
    multiplier
  }

  // Transform outlier videos
  const outlierVideos: ShortsAnalyticsOutlierVideo[] = data.outlierVideos.map(
    (video) => transformOutlierVideo(video, data.avgViews)
  )

  // Transform recent shorts (keep raw numbers for exact display in list and modal)
  const recentShorts: ShortsAnalyticsRecentShort[] = data.recentShorts.map(
    (short) => ({
      id: short.videoId,
      title: short.title,
      thumbnail: short.thumbnail,
      views: short.views,
      likes: short.likes,
      comments: short.comments,
      duration: formatDuration(short.duration),
      age: dayjs(short.publishedAt).fromNow(),
      score: calculateScore(short.views, data.avgViews),
      outlier: data.outlierVideos.some(
        (outlier) => outlier.videoId === short.videoId && outlier.isOutlier
      ),
      videoUrl: short.videoUrl,
      tags: short.tags
    })
  )

  return {
    channel,
    metrics,
    trendPoints,
    performanceTrend: data.performanceTrend, // Include full performance trend data
    outliers,
    outlierVideos,
    recentShorts
  }
}
