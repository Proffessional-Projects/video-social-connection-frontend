import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import type { HttpResponse } from '@/module/common/types'

import type { JobStatusResponse } from './types'

type JobBody<T> = HttpResponse<JobStatusResponse<T>> | JobStatusResponse<T>

/**
 * Get job status and result (for polling fallback or initial load).
 * Accepts both envelope { data: job } and direct job response.
 */
export async function getJobStatus<TResult = unknown>(
  jobId: string
): Promise<JobStatusResponse<TResult>> {
  const response = await axiosInstance.get<
    HttpResponse<JobStatusResponse<TResult>>
  >(ENDPOINTS.JOBS_BY_ID.replace(':jobId', jobId))

  const body = response.data as JobBody<TResult>
  const withData = body as HttpResponse<JobStatusResponse<TResult>>
  return (
    withData.data !== undefined ? withData.data : body
  ) as JobStatusResponse<TResult>
}
