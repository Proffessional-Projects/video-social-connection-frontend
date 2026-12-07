import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import { useAuthStore } from '@/module/auth/store'
import type { HttpResponse } from '@/module/common/types'

import { PLATFORM } from '../auth/constant'

import { CONTENT_TYPE } from './constants'
import type {
  ContentFiltersDto,
  DownloadVideoDto,
  DownloadVideoErrorResponse,
  FetchAndSaveResponse,
  PaginatedViralContentResponse,
  SaveVideoResponse,
  SemanticSearchDto,
  SemanticSearchResult,
  SocialContentPlatformImportResult,
  ViralContentVideo
} from './types'

const API_BASE_URL =
  import.meta.env['VITE_BACKEND_URL'] ?? 'http://localhost:8080'

const USE_MOCK_VIRAL =
  String(import.meta.env.VITE_USE_MOCK_VIRAL ?? '').toLowerCase() === 'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Mock data for development
const mockVideos: ViralContentVideo[] = [
  {
    _id: 'mock-1',
    videoId: 'tiktok_video_123',
    platform: PLATFORM.TIKTOK,
    niches: ['Gaming', 'Commentary'],
    title: 'This productivity hack changed my life',
    description: 'Check out this new gadget!',
    thumbnail: 'https://example.com/thumbnail.jpg',
    videoUrl: 'https://example.com/video.mp4',
    url: 'https://www.tiktok.com/@user/video/123',
    contentType: CONTENT_TYPE.VIDEO,
    width: 1080,
    height: 1920,
    views: 1500000,
    likes: 50000,
    shares: 10000,
    comments: 5000,
    hashtags: ['tech', 'review', 'gadgets'],
    mentions: [],
    authorName: 'Tech Reviewer',
    authorUrl: 'https://www.tiktok.com/@techreviewer',
    authorAvatar: 'https://example.com/avatar.jpg',
    authorUsername: '@techreviewer',
    authorId: 'user_123',
    authorVerified: true,
    authorFollowersCount: 1000000,
    duration: 15,
    publishedAt: new Date().toISOString(),
    location: 'United States',
    region: 'US',
    category: 'Tech & Gadgets',
    language: 'en',
    isSponsored: false,
    isAd: false,
    fetchedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

/**
 * Get Viral Content by Niches
 * Fetches viral content filtered by user's niches or provided niches
 */
export const getViralContent = async (
  filters: ContentFiltersDto
): Promise<PaginatedViralContentResponse> => {
  if (USE_MOCK_VIRAL) {
    await sleep(350)
    const limitedVideos = mockVideos.slice(0, 10)
    return {
      videos: limitedVideos,
      pagination: {
        currentPage: filters.page || 1,
        totalPages: 1,
        totalItems: limitedVideos.length,
        itemsPerPage: 10,
        hasNextPage: false,
        hasPrevPage: false,
        nextPage: null,
        prevPage: null
      },
      niches: filters.niches || []
    }
  }

  const queryParams = new URLSearchParams()
  if (filters.page) queryParams.append('page', filters.page.toString())
  if (filters.limit) queryParams.append('limit', filters.limit.toString())
  if (filters.sortBy) queryParams.append('sortBy', filters.sortBy)
  if (filters.timeframe) queryParams.append('timeframe', filters.timeframe)
  if (filters.platform) queryParams.append('platform', filters.platform)
  if (filters.search) queryParams.append('search', filters.search)
  if (filters.region) queryParams.append('region', filters.region)
  if (filters.duration) queryParams.append('duration', filters.duration)
  if (filters.minViews) queryParams.append('minViews', filters.minViews)
  if (filters.maxViews) queryParams.append('maxViews', filters.maxViews)
  if (filters.niches && filters.niches.length > 0) {
    queryParams.append('niches', filters.niches.join(','))
  }

  const response = await axiosInstance.get<
    HttpResponse<PaginatedViralContentResponse>
  >(`${ENDPOINTS.VIRAL_CONTENT_BY_NICHES}?${queryParams.toString()}`)

  return response.data.data
}

/**
 * Toggle Save Video
 * Toggles the save status of a video (save or unsave) in user's personal collection
 */
export const toggleSaveVideo = async (
  videoId: string,
  isSaved: boolean
): Promise<SaveVideoResponse> => {
  if (USE_MOCK_VIRAL) {
    await sleep(200)
    return {
      _id: 'mock-saved-id',
      userId: 'mock-user-id',
      videoId,
      isSaved,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  }

  const response = await axiosInstance.patch<HttpResponse<SaveVideoResponse>>(
    ENDPOINTS.VIRAL_CONTENT_SAVE.replace(':videoId', videoId),
    { isSaved }
  )

  return response.data.data
}

/**
 * Remove Saved Video
 * Removes a video from user's saved collection
 */
export const removeSavedVideo = async (videoId: string): Promise<boolean> => {
  if (USE_MOCK_VIRAL) {
    await sleep(200)
    return true
  }

  const response = await axiosInstance.delete<HttpResponse<null>>(
    ENDPOINTS.VIRAL_CONTENT_REMOVE_SAVED.replace(':videoId', videoId)
  )

  return response.data.status === 200
}

/**
 * Download Video — GET /viral-content/download-video
 * Streams video from backend (YouTube, Instagram, TikTok, direct CDN).
 * Uses fetch so we can validate Content-Type and parse error JSON correctly.
 */
export const downloadVideo = async (
  downloadDto: DownloadVideoDto
): Promise<void> => {
  if (USE_MOCK_VIRAL) {
    await sleep(500)
    window.open(downloadDto.videoUrl, '_blank')
    return
  }

  const { token } = useAuthStore.getState()
  if (!token) {
    throw new Error('Not authenticated')
  }

  const params = new URLSearchParams({ url: downloadDto.videoUrl })
  if (downloadDto.direct === true) {
    params.set('direct', 'true')
  }
  const url = `${API_BASE_URL}${ENDPOINTS.VIRAL_CONTENT_DOWNLOAD_VIDEO}?${params.toString()}`

  const controller = new AbortController()

  const response = await fetch(url, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
    signal: controller.signal
  })

  if (!response.ok) {
    const err = (await response
      .json()
      .catch(() => ({}))) as DownloadVideoErrorResponse
    throw new Error(err.message ?? `Download failed: ${response.status}`)
  }

  const contentType = response.headers.get('Content-Type') ?? ''
  if (!contentType.includes('video/')) {
    const text = await response.text()
    let message = 'Server did not return a video'
    try {
      const err = JSON.parse(text) as DownloadVideoErrorResponse
      message = err.message ?? message
    } catch {
      // use default message
    }
    throw new Error(message)
  }

  const blob = await response.blob()
  if (blob.size === 0) {
    throw new Error('Server returned no file. Please try again later.')
  }

  const disposition = response.headers.get('Content-Disposition') ?? ''
  const filenameMatch = disposition.match(/filename="?([^";\n]+)"?/)
  const filename = filenameMatch?.[1] ?? `viral_video_${Date.now()}.mp4`

  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(objectUrl), 5000)
}

/**
 * Fetch and Save Viral Content
 * Fetches viral content from external sources and saves to database (Admin only)
 */
export const fetchAndSaveViralContent =
  async (): Promise<FetchAndSaveResponse> => {
    if (USE_MOCK_VIRAL) {
      await sleep(2000)
      return {
        totalFetched: 1500,
        saved: 1200,
        updated: 250,
        skipped: 50,
        niches: ['Commentary', 'Ranking', 'Gaming', 'Animation'],
        nichesCount: 4
      }
    }

    const response = await axiosInstance.post<
      HttpResponse<FetchAndSaveResponse>
    >(ENDPOINTS.VIRAL_CONTENT_FETCH_AND_SAVE)

    return response.data.data
  }

/**
 * Import Social Content Data
 * Imports viral content data from JSON files (Admin only)
 */
export const importSocialContent =
  async (): Promise<SocialContentPlatformImportResult> => {
    if (USE_MOCK_VIRAL) {
      await sleep(2000)
      return {
        success: true,
        results: {
          youtube: {
            imported: 500,
            errors: 5,
            errorDetails: []
          },
          instagram: {
            imported: 300,
            errors: 2,
            errorDetails: []
          },
          tiktok: {
            imported: 400,
            errors: 3,
            errorDetails: []
          }
        },
        totalImported: 1200,
        totalErrors: 10
      }
    }

    const response = await axiosInstance.post<
      HttpResponse<SocialContentPlatformImportResult>
    >(ENDPOINTS.VIRAL_CONTENT_IMPORT_SOCIAL)

    return response.data.data
  }

/**
 * Semantic Search (sync)
 * Performs semantic search with provided query
 */
export const semanticSearch = async (
  searchDto: SemanticSearchDto
): Promise<SemanticSearchResult> => {
  const response = await axiosInstance.post<HttpResponse<SemanticSearchResult>>(
    ENDPOINTS.VIRAL_CONTENT_SEMANTIC_SEARCH,
    searchDto
  )

  return response.data.data
}

/** Async job created response (202) */
export interface SemanticSearchAsyncJobCreated {
  jobId: string
  status: 'pending'
  type: string
  message: string
  wsNamespace: string
}

/**
 * Semantic Search (async)
 * Starts a job; get results via WebSocket (job:complete) or GET /jobs/:jobId
 */
export const semanticSearchAsync = async (
  searchDto: SemanticSearchDto
): Promise<SemanticSearchAsyncJobCreated> => {
  const response = await axiosInstance.post<
    HttpResponse<SemanticSearchAsyncJobCreated>
  >(ENDPOINTS.VIRAL_CONTENT_SEMANTIC_SEARCH_ASYNC, searchDto, {
    skipSuccessToast: true
  } as { skipSuccessToast?: boolean })

  return response.data.data
}
