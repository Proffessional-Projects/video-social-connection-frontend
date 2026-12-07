import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import type { HttpResponse } from '@/module/common/types'

import type {
  AdvancedCreatorSearchFiltersDto,
  CreatorSearchResponse
} from './types'

const USE_MOCK_ADVANCED_SEARCH =
  String(import.meta.env.VITE_USE_MOCK_ADVANCED_SEARCH ?? '').toLowerCase() ===
  'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Search Creators
 * Searches and filters YouTube creators with advanced criteria
 */
export async function searchCreators(
  filters: AdvancedCreatorSearchFiltersDto
): Promise<CreatorSearchResponse> {
  if (USE_MOCK_ADVANCED_SEARCH) {
    await sleep(1000)
    // Return empty mock response - can be enhanced with mock data if needed
    return {
      creators: [],
      totalFound: 0,
      totalProcessed: 0
    }
  }

  const queryParams = new URLSearchParams()

  if (filters.niche) queryParams.append('niche', filters.niche)
  if (filters.minSubscribers !== undefined)
    queryParams.append('minSubscribers', filters.minSubscribers.toString())
  if (filters.maxSubscribers !== undefined)
    queryParams.append('maxSubscribers', filters.maxSubscribers.toString())
  if (filters.minAvgViews !== undefined)
    queryParams.append('minAvgViews', filters.minAvgViews.toString())
  if (filters.minUploadFrequency !== undefined)
    queryParams.append(
      'minUploadFrequency',
      filters.minUploadFrequency.toString()
    )
  if (filters.maxUploadFrequency !== undefined)
    queryParams.append(
      'maxUploadFrequency',
      filters.maxUploadFrequency.toString()
    )
  if (filters.sortBy) queryParams.append('sortBy', filters.sortBy)
  if (filters.maxResults !== undefined)
    queryParams.append('maxResults', filters.maxResults.toString())

  const response = await axiosInstance.get<HttpResponse<CreatorSearchResponse>>(
    `${ENDPOINTS.ADVANCED_CREATOR_SEARCH}?${queryParams.toString()}`
  )

  return response.data.data
}
