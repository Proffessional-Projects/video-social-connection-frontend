import { PLATFORM_DISPLAY_NAMES, UPLOAD_STATUS } from './constants'
import type { PlatformUploadResult } from './types'

export const getPlatformStatusStyle = (status: string): string => {
  if (status === UPLOAD_STATUS.SUCCESS) {
    return 'border-green-500/30 bg-green-500/20 text-green-400'
  }
  if (status === UPLOAD_STATUS.FAILED) {
    return 'border-red-500/30 bg-red-500/20 text-red-400'
  }
  return 'border-yellow-500/30 bg-yellow-500/20 text-yellow-400'
}

export const getPlatformEntries = (
  platforms: PlatformUploadResult
): Array<{ key: string; name: string; data: (typeof platforms)[string] }> => {
  return Object.entries(platforms).map(([key, data]) => ({
    key,
    name:
      PLATFORM_DISPLAY_NAMES[key as keyof typeof PLATFORM_DISPLAY_NAMES] ?? key,
    data
  }))
}

export const getPlatformInfoMessage = (
  platformKey: string,
  data: PlatformUploadResult[string]
): string | null => {
  if (platformKey === 'tiktok') {
    return (
      data.note ??
      data.publishStatus ??
      'Sent to TikTok drafts/inbox. Review and publish from the TikTok app.'
    )
  }

  if (data.status === UPLOAD_STATUS.FAILED) {
    return data.error ?? 'Upload failed.'
  }

  return null
}
