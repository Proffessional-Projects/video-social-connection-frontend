import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useAuthStore } from '@/module/auth/store'
import { useMutation, useQuery } from '@tanstack/react-query'

import type { PLATFORM } from '../auth/constant'

import {
  getAvailableNiches,
  getSocialConnectionStatus,
  initiateOAuth,
  saveNiches
} from './services'
import type { SaveNichesDto, SocialConnectionStatus } from './types'

export const useGetAvailableNiches = () => {
  return useMutation<string[], Error, void>({
    mutationFn: () => getAvailableNiches()
  })
}

/** Fetch available niches from API (for onboarding step 1) */
export const useAvailableNichesQuery = (enabled = true) => {
  return useQuery<string[], Error>({
    queryKey: [REACT_QUERY_KEYS.ONBOARDING_SOCIAL_CONNECTION_STATUS, 'niches'],
    queryFn: getAvailableNiches,
    enabled
  })
}

export const useSaveNiches = () => {
  const { setAuthStorage } = useAuthStore()

  return useMutation<{ contentNiches: string[] }, Error, SaveNichesDto>({
    mutationFn: saveNiches,
    onSuccess: (data) => {
      // Update user's contentNiches in auth storage
      const { authStorage } = useAuthStore.getState()
      if (authStorage?.user) {
        setAuthStorage({
          ...authStorage,
          user: {
            ...authStorage.user,
            contentNiches: data.contentNiches
          }
        })
      }
    }
  })
}

export const useGetSocialConnectionStatus = () => {
  return useMutation<SocialConnectionStatus, Error, void>({
    mutationFn: () => getSocialConnectionStatus()
  })
}

/** Single shared query for onboarding step 2 – fetches once per mount, no per-card calls */
export const useSocialConnectionStatusQuery = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.ONBOARDING_SOCIAL_CONNECTION_STATUS],
    queryFn: () => getSocialConnectionStatus()
  })
}

export const useInitiateOAuth = () => {
  return useMutation<
    { authUrl: string; state: string },
    Error,
    { platform: PLATFORM; redirectPath?: string }
  >({
    mutationFn: ({ platform, redirectPath }) =>
      initiateOAuth(platform, redirectPath),
    onSuccess: (data) => {
      // Redirect user to authorization URL
      window.location.href = data.authUrl
    }
  })
}
