import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

import { formatDuration, formatNumber } from '@/module/viral/utils'

import { PLATFORM } from '../auth/constant'
import type { ShortsAnalyticsRecentShort } from '../shortsAnalytics/types'
import type { ViralContentVideo } from '../viral/types'

import type { RecentScript } from './types'

// Extend dayjs with relativeTime plugin
dayjs.extend(relativeTime)

/**
 * Formats a date to relative time (e.g., "2 hours ago", "1 day ago")
 */
export const formatRelativeTime = (dateString: string): string => {
  return dayjs(dateString).fromNow()
}

/**
 * Formats video views count to readable string
 */
export const formatVideoViews = (views: number): string => {
  return `${formatNumber(views)} views`
}

/**
 * Gets platform label for display
 */
export const getPlatformLabel = (platform: PLATFORM): string => {
  const labels: Record<PLATFORM, string> = {
    [PLATFORM.TIKTOK]: 'TikTok',
    [PLATFORM.INSTAGRAM]: 'Instagram',
    [PLATFORM.YOUTUBE]: 'YouTube'
  }
  return labels[platform] || platform
}

/**
 * Transforms RecentVideo to DashboardOverviewSavedVideo format
 */
export const transformRecentVideo = (
  video: ViralContentVideo
): {
  title: string
  platform: string
  views: string
  thumbnail: string
  id: string
} => {
  return {
    title: video.title,
    platform: getPlatformLabel(video.platform),
    views: formatVideoViews(video.views),
    thumbnail: video.thumbnail || '',
    id: video._id
  }
}

/**
 * Transforms RecentScript to DashboardOverviewSavedScript format
 */
export const transformRecentScript = (
  script: RecentScript
): {
  title: string
  status: string
  time: string
  id: string
} => {
  return {
    title: script.title,
    status: script.type === 'analyzed' ? 'Analyzed' : 'Rewritten',
    time: formatRelativeTime(script.savedAt),
    id: script.id
  }
}

/**
 * Transforms RecentVideo to ShortItemData format for ShortItemList
 */
export const transformRecentVideoToShortItem = (
  video: ViralContentVideo
): ShortsAnalyticsRecentShort => {
  // Calculate a simple score based on views (0-100 scale)
  // Using a logarithmic scale: log10(views) * 10, capped at 100
  const score = Math.min(Math.floor(Math.log10(video.views + 1) * 10), 100)

  return {
    id: video._id,
    title: video.title,
    thumbnail: video.thumbnail,
    views: video.views,
    likes: video.likes,
    comments: undefined,
    duration: formatDuration(video.duration),
    age: formatRelativeTime(video.fetchedAt.toString()),
    score,
    outlier: false,
    videoUrl: video.videoUrl,
    tags: undefined
  }
}
