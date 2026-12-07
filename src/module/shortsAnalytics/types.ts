// API Request Types
export interface AnalyzeChannelDto {
  channelUrl: string
  from?: string
  to?: string
}

// API Response Types (from README)
export interface PerformanceTrendItem {
  week: string
  avgViews: number
  videoCount: number
  hasData: boolean
}

export interface OutlierVideo {
  videoId: string
  title: string
  thumbnail: string
  publishedAt: Date | string
  views: number
  likes: number
  comments: number
  duration: number
  description?: string
  videoUrl: string
  tags?: string[] | null
  isOutlier: boolean
}

export interface RecentShort {
  videoId: string
  title: string
  thumbnail: string
  publishedAt: Date | string
  views: number
  likes: number
  comments: number
  duration: number
  description?: string
  videoUrl: string
  tags?: string[] | null
}

export interface ChannelAnalysisData {
  channelName: string
  subscribers: number
  totalRecentShorts: number
  totalVideos: number
  avgViews: number
  uploadFrequency: string
  totalViews: number
  isGrowing: boolean
  performanceTrend: PerformanceTrendItem[]
  outlierVideos: OutlierVideo[]
  recentShorts: RecentShort[]
}

// UI Types (transformed from API response)
export type ShortsAnalyticsMetricKey =
  | 'totalShorts'
  | 'averageViews'
  | 'uploadFrequency'
  | 'totalViews'

export type ShortsAnalyticsChannelStatus = 'growing' | 'stable' | 'declining'

export type ShortsAnalyticsChannelSummary = {
  name: string
  subscribersLabel: string
  status: ShortsAnalyticsChannelStatus
}

export type ShortsAnalyticsMetrics = Record<ShortsAnalyticsMetricKey, string>

export type ShortsAnalyticsRecentShort = {
  id: string
  title: string
  thumbnail?: string
  views: number
  likes: number
  comments?: number
  duration: string
  age: string
  score: number
  outlier: boolean
  videoUrl?: string
  tags?: string[] | null
}

export type ShortsAnalyticsOutlierVideo = {
  id: string
  title: string
  thumbnail?: string
  views: number
  likes: number
  comments: number
  duration: string
  age: string
  score: number
  isOutlier: boolean
  videoUrl?: string
  tags?: string[] | null
}

export type ShortsAnalyticsResponse = {
  channel: ShortsAnalyticsChannelSummary
  metrics: ShortsAnalyticsMetrics
  trendPoints: number[]
  performanceTrend?: PerformanceTrendItem[] // Include full performance trend data
  outliers: {
    count: number
    multiplier: number
  }
  outlierVideos: ShortsAnalyticsOutlierVideo[]
  recentShorts: ShortsAnalyticsRecentShort[]
}

export type ShortsAnalyticsRequest = AnalyzeChannelDto
