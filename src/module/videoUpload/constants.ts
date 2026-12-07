import { PLATFORM } from '../auth/constant'

import type { PlatformStatus } from './types'

export enum UPLOAD_STATUS {
  SUCCESS = 'success',
  FAILED = 'failed'
}

export const PLATFORMS: PLATFORM[] = [
  PLATFORM.TIKTOK,
  PLATFORM.INSTAGRAM,
  PLATFORM.YOUTUBE
]

export const PLATFORM_DISPLAY_NAMES: Record<PLATFORM, string> = {
  tiktok: 'TikTok',
  instagram: 'Instagram',
  youtube: 'YouTube'
}

export const PLATFORM_ICONS: Record<PLATFORM, string> = {
  tiktok: '🎵',
  instagram: '📷',
  youtube: '▶️'
}

// File size limits (in bytes)
export const FILE_SIZE_LIMITS: Record<PLATFORM, number> = {
  tiktok: 287 * 1024 * 1024, // ~287MB
  instagram: 100 * 1024 * 1024, // ~100MB
  youtube: 128 * 1024 * 1024 * 1024 // ~128GB (practical limit is much lower)
}

// Caption length limits
export const CAPTION_LENGTH_LIMITS: Record<PLATFORM, number> = {
  tiktok: 2200,
  instagram: 2200,
  youtube: 5000
}

// Supported video formats
export const SUPPORTED_VIDEO_FORMATS = [
  'video/mp4',
  'video/quicktime', // MOV
  'video/x-msvideo', // AVI
  'video/x-matroska', // MKV
  'video/webm'
]

export const SUPPORTED_VIDEO_EXTENSIONS = [
  '.mp4',
  '.mov',
  '.avi',
  '.mkv',
  '.webm'
]

// Default pagination
export const DEFAULT_PAGE = 1
export const DEFAULT_LIMIT = 10
export const MAX_LIMIT = 50

// Mock data for development
export const MOCK_PLATFORM_STATUSES: PlatformStatus[] = [
  {
    platform: PLATFORM.TIKTOK,
    connected: true,
    username: 'creator123'
  },
  {
    platform: PLATFORM.INSTAGRAM,
    connected: true,
    username: 'creator_insta'
  },
  {
    platform: PLATFORM.YOUTUBE,
    connected: false,
    username: null
  }
]
