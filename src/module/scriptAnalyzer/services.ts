import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import type { HttpResponse, Pagination } from '@/module/common/types'
import type { AsyncJobCreated } from '@/module/jobs/types'

import {
  // MOCK_SCRIPT_ANALYSIS_RESPONSE,
  MOCK_SCRIPT_REWRITER_RESPONSE,
  ScriptAnalyzerTab
} from './constants'
import type {
  AnalyzeScriptDto,
  RewriteFeedbackRequest,
  RewriteScriptDto,
  RewriteSessionData,
  SavedScript,
  SaveRewrittenScriptDto,
  SaveScriptDto,
  SaveScriptResponse,
  ScriptAnalyzerResponse,
  ScriptRewriterApiResponse,
  ScriptRewriterResponse,
  StartRewriteSessionRequest,
  StyleChangesType
} from './types'

const USE_MOCK_SCRIPT_ANALYZER =
  String(import.meta.env.VITE_USE_MOCK_SCRIPT_ANALYZER ?? '').toLowerCase() ===
  'true'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function analyzeScript(
  req: AnalyzeScriptDto
): Promise<ScriptAnalyzerResponse> {
  // Use mock data if enabled
  // if (USE_MOCK_SCRIPT_ANALYZER) {
  //   await sleep(2000)
  //   return MOCK_SCRIPT_ANALYSIS_RESPONSE
  // }

  // Call API
  const response = await axiosInstance.post<
    HttpResponse<ScriptAnalyzerResponse>
  >(ENDPOINTS.SCRIPT_ANALYZER_ANALYZE, req)

  return response.data.data
}

/**
 * Start script analyzer job (async). Get result via WebSocket (job:complete) or GET /jobs/:jobId.
 */
export async function analyzeScriptAsync(
  req: AnalyzeScriptDto
): Promise<AsyncJobCreated> {
  const response = await axiosInstance.post<HttpResponse<AsyncJobCreated>>(
    ENDPOINTS.SCRIPT_ANALYZER_ANALYZE_ASYNC,
    req,
    { skipSuccessToast: true } as { skipSuccessToast?: boolean }
  )
  return response.data.data
}

export async function saveScript(
  data: SaveScriptDto
): Promise<SaveScriptResponse> {
  const response = await axiosInstance.post<HttpResponse<SaveScriptResponse>>(
    ENDPOINTS.SCRIPT_ANALYZER_SAVE,
    data
  )

  return response.data.data
}

export async function getSavedScripts(
  page: number = 1,
  limit: number = 10,
  type?: ScriptAnalyzerTab
): Promise<{
  data: SavedScript[]
  pagination: Pagination
}> {
  const params: { page: number; limit: number; type?: string } = {
    page,
    limit
  }
  if (type) params.type = type

  const response = await axiosInstance.get<
    HttpResponse<{
      data: SavedScript[]
      pagination: Pagination
    }>
  >(ENDPOINTS.SCRIPT_ANALYZER_SAVED, {
    params
  })

  return response.data.data
}

// ============================================
// Script Rewriter Services
// ============================================

/**
 * Start a new rewrite session
 * Creates a session in 'awaiting_style_approval' status
 */
export async function startRewriteSession(
  req: StartRewriteSessionRequest
): Promise<RewriteSessionData> {
  const response = await axiosInstance.post<
    ScriptRewriterApiResponse<RewriteSessionData>
  >(ENDPOINTS.SCRIPT_REWRITER_REWRITE_START, req)

  return response.data.data
}

/**
 * Get current rewrite session state
 * Use to poll or reload session after page refresh
 */
export async function getRewriteSession(
  sessionId: string
): Promise<RewriteSessionData> {
  const response = await axiosInstance.get<
    ScriptRewriterApiResponse<RewriteSessionData>
  >(ENDPOINTS.SCRIPT_REWRITER_REWRITE_GET.replace(':sessionId', sessionId))

  return response.data.data
}

/**
 * Approve style and generate first rewrite
 * Only available when status === 'awaiting_style_approval'
 */
export async function approveStyle(
  sessionId: string
): Promise<RewriteSessionData> {
  const response = await axiosInstance.post<
    ScriptRewriterApiResponse<RewriteSessionData>
  >(
    ENDPOINTS.SCRIPT_REWRITER_REWRITE_APPROVE_STYLE.replace(
      ':sessionId',
      sessionId
    )
  )

  return response.data.data
}

/**
 * Revise the extracted style profile
 * Only available when status === 'awaiting_style_approval'
 * Limited by maxStyleRevisions
 */
export async function reviseStyle(
  sessionId: string,
  req: RewriteFeedbackRequest
): Promise<RewriteSessionData> {
  const response = await axiosInstance.post<
    ScriptRewriterApiResponse<RewriteSessionData>
  >(
    ENDPOINTS.SCRIPT_REWRITER_REWRITE_REVISE_STYLE.replace(
      ':sessionId',
      sessionId
    ),
    req
  )

  return response.data.data
}

/**
 * @deprecated Use startRewriteSession instead
 * Legacy rewrite script function
 * Automatically calls: start -> get -> approve-style -> return formatted response
 */
export async function rewriteScript(
  req: RewriteScriptDto
): Promise<ScriptRewriterResponse> {
  // Use mock data if enabled
  if (USE_MOCK_SCRIPT_ANALYZER) {
    await sleep(3000)
    return MOCK_SCRIPT_REWRITER_RESPONSE
  }

  // Start the rewrite session
  const session = await startRewriteSession({
    script: req.script,
    referenceChannelUrl: req.referenceChannelUrl,
    custom_instructions: req.custom_instructions
  })

  // Get the session state to ensure we have the latest data
  const sessionState = await getRewriteSession(session.sessionId)

  // Automatically approve style to generate the rewritten script
  const approvedSession = await approveStyle(sessionState.sessionId)

  // Convert session data to legacy format (ScriptRewriterResponse)
  const styleProfile = approvedSession.artifacts.styleProfile as {
    tone?: string[]
    structure?: string | string[]
    [key: string]: unknown
  } | null

  const styleChanges = approvedSession.artifacts.styleChanges as {
    tone?: string[]
    structure?: string | string[]
    [key: string]: unknown
  } | null

  // Transform to StyleChangesType format
  // Prefer styleChanges if available (from approve-style), otherwise use styleProfile
  let finalStyleChanges: StyleChangesType = { tone: [], structure: [] }

  const sourceData = styleChanges || styleProfile

  if (sourceData) {
    // Handle tone
    let toneArray: string[] = []
    if (Array.isArray(sourceData.tone)) {
      toneArray = sourceData.tone
    } else if (sourceData.tone) {
      toneArray = [sourceData.tone]
    }

    // Handle structure
    let structureArray: string[] = []
    if (Array.isArray(sourceData.structure)) {
      structureArray = sourceData.structure
    } else if (typeof sourceData.structure === 'string') {
      structureArray = [sourceData.structure]
    }

    finalStyleChanges = {
      tone: toneArray,
      structure: structureArray
    }
  }

  return {
    rewrittenScript: approvedSession.artifacts.rewrittenScript || '',
    styleChanges: finalStyleChanges,
    referenceChannel: approvedSession.referenceChannel.name || '',
    referenceChannelUrl: approvedSession.referenceChannel.channelUrl,
    sessionId: approvedSession.sessionId
  }
}

export async function saveRewrittenScript(
  data: SaveRewrittenScriptDto
): Promise<SaveScriptResponse> {
  const response = await axiosInstance.post<HttpResponse<SaveScriptResponse>>(
    ENDPOINTS.SCRIPT_REWRITER_SAVE,
    data
  )

  return response.data.data
}

export async function getSavedRewrittenScripts(
  page: number = 1,
  limit: number = 10
): Promise<{
  data: SavedScript[]
  pagination: Pagination
}> {
  const response = await axiosInstance.get<
    HttpResponse<{
      data: SavedScript[]
      pagination: Pagination
    }>
  >(ENDPOINTS.SCRIPT_REWRITER_SAVED, {
    params: { page, limit }
  })

  return response.data.data
}
