import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'

import type { PLATFORM } from '../auth/constant'

import type {
  AvailableNichesResponse,
  OAuthAuthorizeApiResponse,
  SaveNichesApiResponse,
  SaveNichesDto,
  SocialConnectionStatusResponse
} from './types'

const USE_MOCK_AUTH =
  String(import.meta.env.VITE_USE_MOCK_AUTH ?? '').toLowerCase() === 'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Get available niches - Retrieves list of all available content niches
 */
export const getAvailableNiches = async (): Promise<string[]> => {
  if (USE_MOCK_AUTH) {
    await sleep(200)
    return ['Commentary', 'Ranking', 'Gaming', 'Animation']
  }

  const response = await axiosInstance.get<AvailableNichesResponse>(
    ENDPOINTS.GET_AVAILABLE_NICHES
  )

  return response.data.data
}

/**
 * Save niches - Saves selected content niches for authenticated user
 * Requires at least one social media connection
 */
export const saveNiches = async (
  data: SaveNichesDto
): Promise<SaveNichesApiResponse['data']> => {
  if (USE_MOCK_AUTH) {
    await sleep(450)
    return {
      contentNiches: data.niches
    }
  }

  const response = await axiosInstance.post<SaveNichesApiResponse>(
    ENDPOINTS.SAVE_NICHES,
    data
  )

  return response.data.data
}

/**
 * Get social connection status - Retrieves social media connection status
 */
export const getSocialConnectionStatus = async (): Promise<
  SocialConnectionStatusResponse['data']
> => {
  if (USE_MOCK_AUTH) {
    await sleep(200)
    return {
      isYoutubeConnected: false,
      isInstagramConnected: false,
      isTiktokConnected: false
    }
  }

  const response = await axiosInstance.get<SocialConnectionStatusResponse>(
    ENDPOINTS.GET_SOCIAL_CONNECTION_STATUS
  )

  return response.data.data
}

/**
 * Initiate OAuth - Gets authorization URL for social platform connection
 */
export const initiateOAuth = async (
  platform: PLATFORM,
  redirectPath?: string
): Promise<OAuthAuthorizeApiResponse['data']> => {
  if (USE_MOCK_AUTH) {
    await sleep(200)
    return {
      authUrl: `https://mock-oauth.com/${platform}/authorize?mock=true`,
      state: 'mock-state-string'
    }
  }

  const endpoint = ENDPOINTS.OAUTH_AUTHORIZE.replace(':platform', platform)
  const params = new URLSearchParams()
  if (redirectPath) {
    params.append('redirectPath', redirectPath)
  }

  const url = params.toString() ? `${endpoint}?${params.toString()}` : endpoint

  const response = await axiosInstance.get<OAuthAuthorizeApiResponse>(url)

  return response.data.data
}
