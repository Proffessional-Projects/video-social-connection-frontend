import type { HttpResponse } from '@/module/common/types'

import type { PLATFORM } from '../auth/constant'

import type { UPLOAD_STATUS } from './constants'

// Request DTOs
export interface UploadVideoDto {
  caption: string
  hashtags: string
  platforms: PLATFORM[]
}

export interface UploadVideoRequest {
  video: File
  caption: string
  hashtags: string
  platforms: PLATFORM[]
}

// Response DTOs
export interface PlatformStatus {
  platform: PLATFORM
  connected: boolean
  username: string | null
}

export interface PlatformUploadResult {
  [platform: string]: {
    postId?: string
    url?: string
    status: UPLOAD_STATUS
    error?: string
    publishStatus?: string
    note?: string
  }
}

export interface UploadedPost {
  _id: string
  userId: string
  videoS3Url: string
  videoS3Key: string
  caption: string
  hashtags: string
  platforms: PlatformUploadResult
  createdAt: string
  updatedAt: string
}

export interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  hasNextPage: boolean
  hasPrevPage: boolean
  nextPage: number | null
  prevPage: number | null
}

// API Response Types
export interface GetPlatformsResponse {
  data: PlatformStatus[]
}

export interface UploadVideoResponse {
  data: {
    postId: string
    videoUrl: string
    platforms: PlatformUploadResult
  }
}

export interface GetRecentPostsResponse {
  data: {
    data: UploadedPost[]
    pagination: PaginationInfo
  }
}

export interface DeletePostResponse {
  data: null
}

// API Response wrappers
export type ApiGetPlatformsResponse = HttpResponse<PlatformStatus[]>

export type ApiUploadVideoResponse = HttpResponse<{
  postId: string
  videoUrl: string
  platforms: PlatformUploadResult
}>

export type ApiGetRecentPostsResponse = HttpResponse<{
  data: UploadedPost[]
  pagination: PaginationInfo
}>

export type ApiDeletePostResponse = HttpResponse<null>

// OAuth Connection Types
export interface OAuthConnection {
  _id: string
  platform: PLATFORM
  platformUserId: string
  platformUsername: string
  profileUrl: string
  scopes: string[]
  isActive: boolean
  tokenExpiry: string
  lastRefreshed: string
  createdAt: string
  updatedAt: string
}

export interface DisconnectPlatformResponse {
  data: null
}

export type ApiGetOAuthConnectionsResponse = HttpResponse<OAuthConnection[]>
export type ApiDisconnectPlatformResponse = HttpResponse<null>
