import type { CreatorSortBy, UploadActivity } from './constants'

// Creator object matching API documentation
export interface Creator {
  channelId: string
  channelName: string
  niche: string
  avgViews: number
  subscribers: number
  growth: null
  lastUpload: string
  channelUrl: string
  thumbnail: string
  uploadActivity: UploadActivity
  publishedAtDate: Date | string
}

export interface CreatorError {
  channelId: string
  channelName: string
  error: string
}

// Request filters matching API documentation
export interface AdvancedSearchFilters {
  niche?: string
  minSubscribers?: number
  maxSubscribers?: number
  minAvgViews?: number
  minUploadFrequency?: number
  maxUploadFrequency?: number
  sortBy?: CreatorSortBy
  maxResults?: number
}

// API Request DTO
export interface AdvancedCreatorSearchFiltersDto {
  niche?: string
  minSubscribers?: number
  maxSubscribers?: number
  minAvgViews?: number
  minUploadFrequency?: number
  maxUploadFrequency?: number
  sortBy?: CreatorSortBy
  maxResults?: number
}

// API Response matching documentation
export interface CreatorSearchResponse {
  creators: Creator[]
  totalFound: number
  totalProcessed: number
  errors?: CreatorError[]
}
