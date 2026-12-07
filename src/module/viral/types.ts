import type { PLATFORM } from '../auth/constant'
import type { Pagination } from '../common/types'

import type {
  CONTENT_TYPE,
  VIRAL_CONTENT_SORT_BY,
  VIRAL_TREND_MODE
} from './constants'

export interface SocialResults {
  imported: number
  errors: number
  errorDetails: string[]
}

export interface ContentFiltersDto {
  // Pagination
  page?: number
  limit?: number

  // Filters
  timeframe?: VIRAL_TREND_MODE
  platform?: PLATFORM | 'all'
  search?: string
  sortBy?: VIRAL_CONTENT_SORT_BY
  region?: string
  duration?: string
  minViews?: string
  maxViews?: string
  niches?: string[]
}

// Video Object matching API documentation
export interface ViralContentVideo {
  _id: string
  videoId: string
  platform: PLATFORM
  niches: string[]
  title: string
  description?: string
  thumbnail?: string
  videoUrl: string
  url?: string
  contentType: CONTENT_TYPE
  width?: number
  height?: number

  // Engagement metrics
  views: number
  likes: number
  shares: number
  comments: number
  hashtags: string[]
  mentions: string[]

  // Author information
  authorName?: string
  authorUrl?: string
  authorAvatar?: string
  authorUsername?: string
  authorId?: string
  authorVerified?: boolean
  authorFollowersCount?: number

  // Content metadata
  duration?: number
  publishedAt?: Date | string
  location?: string
  region?: string
  category: string
  language?: string

  // Music/Audio
  musicArtist?: string
  musicTitle?: string
  musicId?: string

  // Flags
  isSponsored?: boolean
  isAd?: boolean
  isSaved?: boolean

  // Timestamps
  fetchedAt: Date | string
  createdAt: Date | string
  updatedAt: Date | string
}

// Paginated Response
export interface PaginatedViralContentResponse {
  videos: ViralContentVideo[]
  pagination: Pagination
  niches: string[] // Niches used for filtering
}

// Save Video Response
export interface SaveVideoResponse {
  _id: string
  userId: string
  videoId: string
  isSaved: boolean
  createdAt: Date | string
  updatedAt: Date | string
}

// Fetch and Save Response
export interface FetchAndSaveResponse {
  totalFetched: number
  saved: number
  updated: number
  skipped: number
  niches: string[]
  nichesCount: number
}

export interface SocialContentPlatformImportResult {
  success: boolean
  results: {
    youtube: SocialResults
    instagram: SocialResults
    tiktok: SocialResults
  }
  totalImported: number
  totalErrors: number
}

// Semantic Search DTO
export interface SemanticSearchDto {
  query: string // 2-200 characters
  platforms?: string[] // Optional platform filter
  niches?: string[] // Optional niche filter
  limit?: number // 1-100, default: 20
  minScore?: number // 0-1, default: 0.25
  excludeSpam?: boolean // Default: true
}

// Semantic Search Result
export interface SemanticSearchResult {
  query: string
  count: number
  results: Array<ViralContentVideo & { similarityScore: number }>
}

// Search Mode
export enum SEARCH_MODE {
  NICHE = 'niche', // Regular niche-based search
  SEMANTIC = 'semantic' // AI-powered semantic search
}

/** Query params for the download endpoint */
export interface DownloadVideoDto {
  videoUrl: string
  direct?: boolean
}

/** Error response when API returns JSON (non-2xx or non-stream) */
export interface DownloadVideoErrorResponse {
  status: number
  data: null
  message: string
  debug?: Record<string, unknown>
}
