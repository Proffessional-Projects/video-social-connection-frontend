import { useState } from 'react'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useAuthStore } from '@/module/auth/store'
import { getJobStatus } from '@/module/jobs/services'
import type { JobStatus } from '@/module/jobs/types'
import { useJobsSocket } from '@/module/jobs/useJobsSocket'
import { useMutation, useQuery } from '@tanstack/react-query'

import { findCompetitors, findCompetitorsAsync } from './services'
import type {
  ApiCompetitorFinderResponse,
  CompetitorFinderRequest
} from './types'

const normalizeChannelUrl = (url: string) => url.trim().toLowerCase()

const POLL_INTERVAL_MS = 3000

export const useCompetitorFinder = (
  data: CompetitorFinderRequest,
  enabled: boolean = true
) => {
  const normalizedKey = data.channelUrl
    ? normalizeChannelUrl(data.channelUrl)
    : ''

  return useQuery({
    queryKey: [REACT_QUERY_KEYS.COMPETITOR_FINDER, normalizedKey],
    queryFn: ({ signal }) => findCompetitors(data, signal),
    enabled: enabled !== false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    staleTime: Infinity
  })
}

export const useCompetitorFinderMutation = () => {
  return useMutation({
    mutationFn: (data: CompetitorFinderRequest) => findCompetitors(data)
  })
}

/**
 * Competitor finder (async + WebSocket + polling fallback).
 * Starts job via POST /channel-analytics/competitors/async, then listens for
 * job:update / job:complete / job:failed via WebSocket. Falls back to polling
 * GET /jobs/:jobId when WebSocket is unavailable. Progress bar driven by
 * progress (0–100) and progressMessage.
 */
export const useCompetitorFinderAsync = () => {
  const user = useAuthStore((s) => s.user)
  const { subscribe, unsubscribe } = useJobsSocket(user?._id)
  const [progress, setProgress] = useState<number | null>(null)
  const [progressMessage, setProgressMessage] = useState<string | null>(null)
  const [jobStatus, setJobStatus] = useState<JobStatus | null>(null)

  const mutation = useMutation({
    mutationFn: (
      data: CompetitorFinderRequest
    ): Promise<ApiCompetitorFinderResponse> => {
      setProgress(0)
      setProgressMessage(null)
      setJobStatus('pending')
      return findCompetitorsAsync(data)
        .then(
          ({
            jobId
          }: {
            jobId: string
          }): Promise<ApiCompetitorFinderResponse> => {
            return new Promise((resolve, reject) => {
              let settled = false
              let pollId: ReturnType<typeof setInterval> | null = null

              const settle = (
                result: ApiCompetitorFinderResponse | null,
                error: Error | null
              ) => {
                if (settled) return
                settled = true
                if (pollId) clearInterval(pollId)
                unsubscribe(jobId)
                setProgress(null)
                setProgressMessage(null)
                setJobStatus(null)
                if (error) reject(error)
                else if (result) resolve(result)
                else reject(new Error('Job completed with no result'))
              }

              subscribe<ApiCompetitorFinderResponse>(jobId, {
                onUpdate: (p, m) => {
                  setProgress(p)
                  setProgressMessage(m ?? null)
                  setJobStatus(p >= 100 ? 'completed' : 'processing')
                },
                onComplete: (result) => {
                  setProgress(100)
                  setProgressMessage(null)
                  setJobStatus('completed')
                  settle(result, null)
                },
                onFailed: (err) => {
                  setJobStatus('failed')
                  settle(null, new Error(err))
                }
              })

              const pollJobStatus = async () => {
                try {
                  type JobResult =
                    | ApiCompetitorFinderResponse
                    | { data: ApiCompetitorFinderResponse }
                  const raw = await getJobStatus<JobResult>(jobId)
                  const status = raw?.status
                  const statusLower = String(status ?? '').toLowerCase()
                  const progressVal = raw?.progress ?? 0
                  const progressMsg = raw?.progressMessage ?? null
                  setProgress(progressVal)
                  setProgressMessage(progressMsg)
                  if (
                    statusLower === 'pending' ||
                    statusLower === 'processing' ||
                    statusLower === 'completed' ||
                    statusLower === 'failed'
                  ) {
                    setJobStatus(statusLower as JobStatus)
                  }

                  const result = raw?.result

                  if (statusLower === 'completed' && result != null) {
                    const payload =
                      typeof result === 'object' &&
                      result !== null &&
                      'data' in result
                        ? (result as { data: ApiCompetitorFinderResponse }).data
                        : (result as ApiCompetitorFinderResponse)
                    const hasResult =
                      payload &&
                      ('targetChannel' in payload || 'competitors' in payload)
                    if (hasResult) {
                      settle(payload as ApiCompetitorFinderResponse, null)
                    }
                  } else if (statusLower === 'failed') {
                    const errMsg =
                      (raw as { error?: string })?.error ?? 'Job failed'
                    settle(null, new Error(errMsg))
                  }
                } catch {
                  // Ignore poll errors; WebSocket may still deliver
                }
              }

              pollJobStatus()
              pollId = setInterval(pollJobStatus, POLL_INTERVAL_MS)
            })
          }
        )
        .catch((err) => {
          setProgress(null)
          setProgressMessage(null)
          setJobStatus(null)
          throw err
        })
    }
  })

  return {
    ...mutation,
    progress,
    progressMessage,
    jobStatus
  }
}
