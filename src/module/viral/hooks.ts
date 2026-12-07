import { useState } from 'react'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useAuthStore } from '@/module/auth/store'
import { getJobStatus } from '@/module/jobs/services'
import { useJobsSocket } from '@/module/jobs/useJobsSocket'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  downloadVideo,
  fetchAndSaveViralContent,
  getViralContent,
  importSocialContent,
  removeSavedVideo,
  semanticSearch,
  semanticSearchAsync,
  toggleSaveVideo
} from './services'
import type {
  ContentFiltersDto,
  DownloadVideoDto,
  SemanticSearchDto,
  SemanticSearchResult
} from './types'

/**
 * Get Viral Content by Niches
 * Fetches viral content with filters and pagination
 */
export const useViralContent = (
  filters: ContentFiltersDto,
  options?: { enabled?: boolean }
) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.VIRAL, REACT_QUERY_KEYS.VIRAL_VIDEOS, filters],
    queryFn: () => getViralContent(filters),
    enabled: options?.enabled !== false
  })
}

/**
 * Toggle Save Video
 * Toggles the save status of a video (save or unsave) in user's personal collection
 */
export const useToggleSaveVideo = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ videoId, isSaved }: { videoId: string; isSaved: boolean }) =>
      toggleSaveVideo(videoId, isSaved),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VIRAL, REACT_QUERY_KEYS.VIRAL_VIDEOS]
      })
      queryClient.invalidateQueries({
        queryKey: [
          REACT_QUERY_KEYS.DASHBOARD,
          REACT_QUERY_KEYS.DASHBOARD_RECENT_VIDEOS
        ]
      })
    }
  })
}

/**
 * Remove Saved Video
 * Removes a video from user's saved collection
 */
export const useRemoveSavedVideo = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: removeSavedVideo,
    onSuccess: () => {
      // Invalidate viral content queries to refresh the list
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VIRAL, REACT_QUERY_KEYS.VIRAL_VIDEOS]
      })
    }
  })
}

/**
 * Fetch and Save Viral Content (Admin)
 * Fetches viral content from external sources
 */
export const useFetchAndSaveViralContent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: fetchAndSaveViralContent,
    onSuccess: () => {
      // Invalidate viral content queries to refresh the list
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VIRAL, REACT_QUERY_KEYS.VIRAL_VIDEOS]
      })
    }
  })
}

/**
 * Import Social Content (Admin)
 * Imports viral content data from JSON files
 */
export const useImportSocialContent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: importSocialContent,
    onSuccess: () => {
      // Invalidate viral content queries to refresh the list
      queryClient.invalidateQueries({
        queryKey: [REACT_QUERY_KEYS.VIRAL, REACT_QUERY_KEYS.VIRAL_VIDEOS]
      })
    }
  })
}

/**
 * Download Video
 * Downloads video from YouTube, Instagram, or TikTok
 */
export const useDownloadVideo = () => {
  return useMutation({
    mutationFn: (downloadDto: DownloadVideoDto) => downloadVideo(downloadDto)
  })
}

/**
 * Semantic Search Mutation (sync)
 * Performs semantic search with provided query
 */
export const useSemanticSearch = () => {
  return useMutation({
    mutationFn: (searchDto: SemanticSearchDto) => semanticSearch(searchDto)
  })
}

/** Result shape from job:complete or GET /jobs/:jobId for semantic_search */
type SemanticSearchJobResult = {
  query?: string
  count?: number
  results?: SemanticSearchResult['results']
  videos?: SemanticSearchResult['results']
  data?: {
    query?: string
    count?: number
    results?: SemanticSearchResult['results']
  }
}

const POLL_INTERVAL_MS = 3000

/** Extracts normalized SemanticSearchResult from various backend response shapes */
const normalizeSemanticResult = (
  raw: SemanticSearchJobResult | null
): SemanticSearchResult | null => {
  if (!raw) return null

  const items = raw.results ?? raw.videos ?? raw.data?.results ?? []

  if (!Array.isArray(items)) return null

  return {
    query: raw.query ?? raw.data?.query ?? '',
    count: raw.count ?? raw.data?.count ?? items.length,
    results: items
  }
}

/**
 * Semantic Search Mutation (async + WebSocket + polling fallback)
 * Starts job via POST /async, then listens for job:update / job:complete / job:failed
 * via WebSocket. Falls back to polling GET /jobs/:jobId when WebSocket is unavailable.
 */
export const useSemanticSearchAsync = () => {
  const user = useAuthStore((s) => s.user)
  const userId = user?._id
  const { subscribe, unsubscribe } = useJobsSocket(userId)
  const [progress, setProgress] = useState<number | null>(null)
  const [progressMessage, setProgressMessage] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: (
      searchDto: SemanticSearchDto
    ): Promise<SemanticSearchResult> => {
      setProgress(0)
      setProgressMessage(null)
      return semanticSearchAsync(searchDto).then(({ jobId }) => {
        return new Promise((resolve, reject) => {
          let settled = false

          const settle = (
            result: SemanticSearchResult | null,
            error: Error | null
          ) => {
            if (settled) return
            settled = true
            clearInterval(pollId)
            unsubscribe(jobId)
            setProgress(null)
            setProgressMessage(null)
            if (error) reject(error)
            else if (result) resolve(result)
            else reject(new Error('Job completed with no result'))
          }

          subscribe<SemanticSearchJobResult>(jobId, {
            onUpdate: (p, m) => {
              setProgress(p)
              setProgressMessage(m ?? null)
            },
            onComplete: (result) => {
              const normalized = normalizeSemanticResult(result)
              settle(normalized, null)
            },
            onFailed: (err) => {
              settle(null, new Error(err))
            }
          })

          const pollJobStatus = async () => {
            try {
              const status = await getJobStatus<SemanticSearchJobResult>(jobId)
              setProgress(status.progress)
              setProgressMessage(status.progressMessage ?? null)

              if (status.status === 'completed' && status.result) {
                const normalized = normalizeSemanticResult(status.result)
                settle(normalized, null)
              } else if (status.status === 'failed') {
                settle(null, new Error(status.error ?? 'Job failed'))
              }
            } catch {
              // Ignore poll errors; WebSocket may still deliver
            }
          }

          pollJobStatus()
          const pollId = setInterval(pollJobStatus, POLL_INTERVAL_MS)
        })
      })
    }
  })

  return {
    ...mutation,
    progress,
    progressMessage
  }
}
