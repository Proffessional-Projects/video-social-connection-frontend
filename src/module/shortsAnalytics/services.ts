import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import type { HttpResponse } from '@/module/common/types'

import { MOCK_CHANNEL_ANALYSIS_DATA } from './constants'
import type {
  AnalyzeChannelDto,
  ChannelAnalysisData,
  ShortsAnalyticsRequest,
  ShortsAnalyticsResponse
} from './types'
import { transformChannelAnalysis } from './utils'

const USE_MOCK_SHORTS_ANALYTICS =
  String(import.meta.env.VITE_USE_MOCK_SHORTS_ANALYTICS ?? '').toLowerCase() ===
  'true'

export async function fetchShortsAnalytics(
  req: ShortsAnalyticsRequest
): Promise<ShortsAnalyticsResponse> {
  // Use mock data if enabled - transform the raw API data to UI format
  if (USE_MOCK_SHORTS_ANALYTICS) {
    return transformChannelAnalysis(MOCK_CHANNEL_ANALYSIS_DATA)
  }

  // Prepare request body
  const body: AnalyzeChannelDto = {
    channelUrl: req.channelUrl
  }
  if (req.from) body.from = req.from
  if (req.to) body.to = req.to

  // Call API
  const response = await axiosInstance.post<HttpResponse<ChannelAnalysisData>>(
    ENDPOINTS.CHANNEL_ANALYTICS_ANALYZE,
    body
  )

  // Transform API response to UI format
  return transformChannelAnalysis(response.data.data)
}
