import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import type { AsyncJobCreated } from '@/module/jobs/types'

import type { HttpResponse } from '../common/types'

import type {
  ApiCompetitorFinderResponse,
  CompetitorFinderRequest
} from './types'

const USE_MOCK_COMPETITOR_FINDER =
  String(
    import.meta.env.VITE_USE_MOCK_COMPETITOR_FINDER ?? ''
  ).toLowerCase() === 'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function findCompetitors(
  data: CompetitorFinderRequest,
  signal?: AbortSignal
): Promise<ApiCompetitorFinderResponse> {
  // Use mock data if enabled
  if (USE_MOCK_COMPETITOR_FINDER) {
    await sleep(100000) // ~2.5 min (2–3 min range)
    const { MOCK_COMPETITOR_FINDER_RESPONSE } = await import('./constants')
    return MOCK_COMPETITOR_FINDER_RESPONSE
  }
  const response = await axiosInstance.post<
    HttpResponse<ApiCompetitorFinderResponse>
  >(ENDPOINTS.COMPETITOR_FINDER_FIND_COMPETITORS, data, { signal })

  if (!response.data?.data) throw new Error('Failed to find competitors')

  return response.data.data
}

/**
 * Start competitor finder job (async). Returns jobId (202 Accepted).
 * Get result via WebSocket (job:complete / job:update / job:failed) or GET /jobs/:jobId polling.
 */
export async function findCompetitorsAsync(
  data: CompetitorFinderRequest
): Promise<AsyncJobCreated> {
  const response = await axiosInstance.post<HttpResponse<AsyncJobCreated>>(
    ENDPOINTS.COMPETITOR_FINDER_ASYNC,
    data,
    {
      validateStatus: (status) =>
        status === 200 || status === 201 || status === 202,
      skipSuccessToast: true
    } as {
      validateStatus?: (status: number) => boolean
      skipSuccessToast?: boolean
    }
  )
  if (!response.data?.data?.jobId) {
    throw new Error('Failed to start competitor finder job')
  }
  return response.data.data
}
