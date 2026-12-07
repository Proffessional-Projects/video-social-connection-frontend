import type { PLATFORM } from '@/module/auth/constant'
import type { OnboardingNiche } from '@/module/common/constants/common'
import type { HttpResponse } from '@/module/common/types'

// Onboarding API Types
export interface SaveNichesDto {
  niches: string[] // Array of niche names (strings)
}

export interface SocialConnectionStatus {
  isYoutubeConnected: boolean
  isInstagramConnected: boolean
  isTiktokConnected: boolean
}

export interface SaveNichesResponse {
  contentNiches: string[]
}

/** 400 error when invalid niche selected */
export interface SaveNichesErrorData {
  invalidNiches?: string[]
}

export interface OAuthAuthorizeResponse {
  authUrl: string
  state: string
}

export interface UserOnboardingRequest {
  niches: OnboardingNiche[]
  connectedPlatforms: PLATFORM[]
}

export type AvailableNichesResponse = HttpResponse<string[]>
export type SaveNichesApiResponse = HttpResponse<SaveNichesResponse>
export type SocialConnectionStatusResponse =
  HttpResponse<SocialConnectionStatus>
export type OAuthAuthorizeApiResponse = HttpResponse<OAuthAuthorizeResponse>
