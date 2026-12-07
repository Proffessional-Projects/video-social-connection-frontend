import { useCallback, useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'

import type { JobCompleteEvent, JobFailedEvent, JobUpdateEvent } from './types'

const getJobsBaseUrl = (): string =>
  import.meta.env['VITE_BACKEND_URL'] ?? 'http://localhost:8080'

type JobCallbacks<TResult = unknown> = {
  onUpdate?: (progress: number, message: string | null) => void
  onComplete?: (result: TResult) => void
  onFailed?: (error: string) => void
}

export function useJobsSocket(userId: string | undefined) {
  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)
  const callbacksRef = useRef<Map<string, JobCallbacks>>(new Map())

  useEffect(() => {
    if (!userId) return

    const callbacks = callbacksRef.current
    const baseUrl = getJobsBaseUrl()
    const socket = io(`${baseUrl}/jobs`, {
      query: { userId },
      transports: ['websocket', 'polling']
    })

    socket.on('connect', () => setIsConnected(true))
    socket.on('disconnect', () => setIsConnected(false))

    socket.on('job:update', (data: JobUpdateEvent) => {
      const cbs = callbacks.get(data.jobId)
      if (cbs?.onUpdate) {
        cbs.onUpdate(data.progress ?? 0, data.message ?? null)
      }
    })

    socket.on('job:complete', (data: JobCompleteEvent) => {
      const cbs = callbacks.get(data.jobId)
      if (cbs?.onComplete) {
        cbs.onComplete(data.result)
      }
    })

    socket.on('job:failed', (data: JobFailedEvent) => {
      const cbs = callbacks.get(data.jobId)
      if (cbs?.onFailed) {
        cbs.onFailed(data.error ?? 'Job failed')
      }
    })

    socketRef.current = socket
    return () => {
      socket.removeAllListeners()
      socket.disconnect()
      socketRef.current = null
      callbacks.clear()
      setIsConnected(false)
    }
  }, [userId])

  const subscribe = useCallback(
    <TResult = unknown>(jobId: string, callbacks: JobCallbacks<TResult>) => {
      callbacksRef.current.set(jobId, callbacks as JobCallbacks)
    },
    []
  )

  const unsubscribe = useCallback((jobId: string) => {
    callbacksRef.current.delete(jobId)
  }, [])

  return { isConnected, subscribe, unsubscribe }
}
