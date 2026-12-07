import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import { UPLOAD_STATUS } from './constants'
import type { GetRecentPostsQueryInput } from './schema'
import type {
  ApiDeletePostResponse,
  ApiDisconnectPlatformResponse,
  ApiGetOAuthConnectionsResponse,
  ApiGetPlatformsResponse,
  ApiGetRecentPostsResponse,
  ApiUploadVideoResponse,
  UploadVideoRequest
} from './types'

const USE_MOCK_VIDEO_UPLOAD =
  String(import.meta.env.VITE_USE_MOCK_VIDEO_UPLOAD ?? '').toLowerCase() ===
  'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Get connected platforms for the authenticated user
 */
export const getConnectedPlatforms = async (): Promise<
  ApiGetPlatformsResponse['data']
> => {
  if (USE_MOCK_VIDEO_UPLOAD) {
    await sleep(500)
    const { MOCK_PLATFORM_STATUSES } = await import('./constants')
    return MOCK_PLATFORM_STATUSES
  }

  const response = await axiosInstance.get<ApiGetPlatformsResponse>(
    ENDPOINTS.VIDEO_UPLOAD_PLATFORMS
  )

  if (!response.data?.data) {
    throw new Error('Failed to fetch connected platforms')
  }

  return response.data.data
}

/**
 * Upload video to selected platforms
 */
export const uploadVideo = async (
  data: UploadVideoRequest
): Promise<ApiUploadVideoResponse['data']> => {
  if (USE_MOCK_VIDEO_UPLOAD) {
    await sleep(2000)
    return {
      postId: 'mock-post-id-123',
      videoUrl: 'https://s3.amazonaws.com/bucket/videos/mock_video.mp4',
      platforms: {
        tiktok: {
          postId: 'tiktok_post_123',
          url: 'https://www.tiktok.com/@creator123/video/1234567890',
          status: UPLOAD_STATUS.SUCCESS
        },
        instagram: {
          postId: 'instagram_post_456',
          url: 'https://www.instagram.com/p/ABC123/',
          status: UPLOAD_STATUS.SUCCESS
        }
      }
    }
  }

  // Validate platforms array before creating FormData
  if (!Array.isArray(data.platforms) || data.platforms.length === 0) {
    throw new Error('At least one platform must be selected')
  }

  // Filter out any falsy values and ensure all platforms are valid
  const platformsArray = data.platforms.filter(Boolean)

  if (platformsArray.length === 0) {
    throw new Error('Please select at least one valid platform')
  }

  const formData = new FormData()
  formData.append('video', data.video)
  formData.append('caption', data.caption)
  formData.append('hashtags', data.hashtags)

  // Send platforms as comma-separated string (e.g., "youtube" or "youtube,tiktok")
  formData.append('platforms', platformsArray.join(','))

  const response = await axiosInstance.post<ApiUploadVideoResponse>(
    ENDPOINTS.VIDEO_UPLOAD_UPLOAD,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }
  )

  if (!response.data?.data) {
    throw new Error('Failed to upload video')
  }

  return response.data.data
}

/**
 * Get recent posts with pagination
 */
export const getRecentPosts = async (
  query: GetRecentPostsQueryInput
): Promise<ApiGetRecentPostsResponse['data']> => {
  if (USE_MOCK_VIDEO_UPLOAD) {
    await sleep(500)
    return {
      data: [],
      pagination: {
        currentPage: query.page ?? 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: query.limit ?? 10,
        hasNextPage: false,
        hasPrevPage: false,
        nextPage: null,
        prevPage: null
      }
    }
  }

  const params = new URLSearchParams()
  if (query.page) params.append('page', query.page.toString())
  if (query.limit) params.append('limit', query.limit.toString())

  const response = await axiosInstance.get<ApiGetRecentPostsResponse>(
    `${ENDPOINTS.VIDEO_UPLOAD_RECENT_POSTS}?${params.toString()}`
  )

  if (!response.data?.data) {
    throw new Error('Failed to fetch recent posts')
  }

  return response.data.data
}

/**
 * Delete a post reference
 */
export const deletePost = async (
  postId: string
): Promise<ApiDeletePostResponse['data']> => {
  if (USE_MOCK_VIDEO_UPLOAD) {
    await sleep(300)
    return null
  }

  const response = await axiosInstance.delete<ApiDeletePostResponse>(
    ENDPOINTS.VIDEO_UPLOAD_DELETE_POST.replace(':postId', postId)
  )

  return response.data.data ?? null
}

/**
 * Get OAuth connections with connection IDs
 */
export const getOAuthConnections = async (): Promise<
  ApiGetOAuthConnectionsResponse['data']
> => {
  if (USE_MOCK_VIDEO_UPLOAD) {
    await sleep(300)
    return []
  }

  const response = await axiosInstance.get<ApiGetOAuthConnectionsResponse>(
    ENDPOINTS.OAUTH_CONNECTIONS
  )

  return response.data.data ?? []
}

/**
 * Disconnect a platform by connection ID
 */
export const disconnectPlatform = async (
  connectionId: string
): Promise<ApiDisconnectPlatformResponse['data']> => {
  if (USE_MOCK_VIDEO_UPLOAD) {
    await sleep(300)
    return null
  }

  const response = await axiosInstance.delete<ApiDisconnectPlatformResponse>(
    ENDPOINTS.OAUTH_CONNECTION_BY_ID.replace(':connectionId', connectionId)
  )

  return response.data.data ?? null
}
