/**
 * Job types for async flows (semantic search, competitor finder, script analyzer).
 * Backend returns jobId from POST .../async; results via WebSocket or GET /jobs/:jobId.
 */

export type JobType =
  | 'semantic_search'
  | 'competitor_finder'
  | 'script_analyzer'

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed'

/** Response from POST .../async (202) */
export interface AsyncJobCreated {
  jobId: string
  status: 'pending'
  type: JobType | string
  message: string
  wsNamespace: string
}

/** Response from GET /jobs/:jobId */
export interface JobStatusResponse<TResult = unknown> {
  jobId: string
  type: string
  status: JobStatus
  progress: number
  progressMessage: string | null
  result: TResult | null
  error: string | null
  createdAt: string
  startedAt: string | null
  completedAt: string | null
}

/** WebSocket: job:update */
export interface JobUpdateEvent {
  jobId: string
  status?: JobStatus
  progress?: number
  message?: string
}

/** WebSocket: job:complete */
export interface JobCompleteEvent<TResult = unknown> {
  jobId: string
  type?: string
  result: TResult
}

/** WebSocket: job:failed */
export interface JobFailedEvent {
  jobId: string
  type?: string
  error: string
}

export type JobProgressCallback = (
  progress: number,
  message: string | null
) => void
export type JobCompleteCallback<TResult = unknown> = (result: TResult) => void
export type JobFailedCallback = (error: string) => void
