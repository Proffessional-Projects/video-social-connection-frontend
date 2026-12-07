import { useState } from 'react'

import { useAuthStore } from '@/module/auth/store'
import { getJobStatus } from '@/module/jobs/services'
import type { JobStatus } from '@/module/jobs/types'
import { useJobsSocket } from '@/module/jobs/useJobsSocket'
import {
  fetchChannelTranscripts,
  fetchChannelTranscriptsAsync,
  fetchVideoTranscript
} from '@/module/transcript/services'
import type {
  ChannelTranscriptsData,
  ChannelTranscriptsRequest,
  VideoTranscriptData,
  VideoTranscriptRequest
} from '@/module/transcript/types'
import { useMutation } from '@tanstack/react-query'

export const useVideoTranscript = () => {
  return useMutation<VideoTranscriptData, Error, VideoTranscriptRequest>({
    mutationFn: fetchVideoTranscript
  })
}

export const useChannelTranscripts = () => {
  return useMutation<ChannelTranscriptsData, Error, ChannelTranscriptsRequest>({
    mutationFn: fetchChannelTranscripts
  })
}

const POLL_INTERVAL_MS = 2500

export const useChannelTranscriptsAsync = () => {
  const user = useAuthStore((s) => s.user)
  const { subscribe, unsubscribe } = useJobsSocket(user?._id)
  const [progress, setProgress] = useState<number | null>(null)
  const [progressMessage, setProgressMessage] = useState<string | null>(null)
  const [jobStatus, setJobStatus] = useState<JobStatus | null>(null)

  const mutation = useMutation<
    ChannelTranscriptsData,
    Error,
    ChannelTranscriptsRequest
  >({
    mutationFn: (
      req: ChannelTranscriptsRequest
    ): Promise<ChannelTranscriptsData> => {
      setProgress(0)
      setProgressMessage('Starting analysis...')
      setJobStatus('pending')

      return fetchChannelTranscriptsAsync(req)
        .then(({ jobId }) => {
          return new Promise<ChannelTranscriptsData>((resolve, reject) => {
            let settled = false
            let pollId: ReturnType<typeof setInterval> | null = null

            const settle = (
              result: ChannelTranscriptsData | null,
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

            subscribe<ChannelTranscriptsData>(jobId, {
              onUpdate: (p, m) => {
                setProgress(p ?? 0)
                setProgressMessage(m ?? 'Processing channel transcripts...')
                setJobStatus('processing')
              },
              onComplete: (result) => {
                setProgress(100)
                setProgressMessage('Completed')
                setJobStatus('completed')
                settle(result, null)
              },
              onFailed: (error) => {
                setJobStatus('failed')
                settle(null, new Error(error ?? 'Job failed'))
              }
            })

            const pollJobStatus = async () => {
              try {
                const status = await getJobStatus<ChannelTranscriptsData>(jobId)
                setProgress(status.progress ?? 0)
                setProgressMessage(
                  status.progressMessage ?? 'Processing channel transcripts...'
                )
                setJobStatus(status.status)

                if (status.status === 'completed' && status.result) {
                  settle(status.result, null)
                  return
                }

                if (status.status === 'failed') {
                  settle(null, new Error(status.error ?? 'Job failed'))
                }
              } catch {
                // Ignore transient polling errors; socket may still deliver events.
              }
            }

            pollJobStatus()
            pollId = setInterval(pollJobStatus, POLL_INTERVAL_MS)
          })
        })
        .catch((error: Error) => {
          setProgress(null)
          setProgressMessage(null)
          setJobStatus(null)
          throw error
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
