import { useState } from 'react'

import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useAuthStore } from '@/module/auth/store'
import { useJobsSocket } from '@/module/jobs/useJobsSocket'
import { useMutation, useQuery } from '@tanstack/react-query'

import type { ScriptAnalyzerTab } from './constants'
import {
  analyzeScript,
  analyzeScriptAsync,
  approveStyle,
  getRewriteSession,
  getSavedRewrittenScripts,
  getSavedScripts,
  reviseStyle,
  rewriteScript,
  saveRewrittenScript,
  saveScript,
  startRewriteSession
} from './services'
import type {
  AnalyzeScriptDto,
  RewriteScriptDto,
  SaveRewrittenScriptDto,
  SaveScriptDto,
  ScriptAnalyzerResponse,
  ScriptRewriterResponse,
  StartRewriteSessionRequest,
  StyleChangesType
} from './types'

export const useScriptAnalyzer = () => {
  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.SCRIPT_ANALYZER],
    mutationFn: (req: AnalyzeScriptDto) => analyzeScript(req)
  })
}

/**
 * Script analyzer (async + WebSocket). Starts job, listens for job:update / job:complete / job:failed.
 */
export const useAnalyzeScriptAsync = () => {
  const user = useAuthStore((s) => s.user)
  const { subscribe, unsubscribe } = useJobsSocket(user?._id)
  const [progress, setProgress] = useState<number | null>(null)
  const [progressMessage, setProgressMessage] = useState<string | null>(null)

  const mutation = useMutation({
    mutationKey: [REACT_QUERY_KEYS.SCRIPT_ANALYZER],
    mutationFn: (req: AnalyzeScriptDto): Promise<ScriptAnalyzerResponse> => {
      setProgress(0)
      setProgressMessage(null)
      return analyzeScriptAsync(req).then(({ jobId }) => {
        return new Promise((resolve, reject) => {
          subscribe<ScriptAnalyzerResponse>(jobId, {
            onUpdate: (p, m) => {
              setProgress(p)
              setProgressMessage(m)
            },
            onComplete: (result) => {
              setProgress(100)
              setProgressMessage(null)
              unsubscribe(jobId)
              resolve(result)
            },
            onFailed: (error) => {
              setProgress(null)
              setProgressMessage(null)
              unsubscribe(jobId)
              reject(new Error(error))
            }
          })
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

/**
 * Start a new rewrite session
 * Returns session data with style profile in 'awaiting_style_approval' status
 */
export const useStartRewriteSession = () => {
  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.SCRIPT_REWRITER],
    mutationFn: (req: StartRewriteSessionRequest) => startRewriteSession(req)
  })
}

/**
 * @deprecated Use useStartRewriteSession instead
 * Legacy rewrite script hook
 */
export const useScriptRewriter = () => {
  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.SCRIPT_REWRITER],
    mutationFn: (req: RewriteScriptDto) => rewriteScript(req)
  })
}

/**
 * Revise style and regenerate rewritten script
 * Calls: revise-style -> get session -> approve-style -> return formatted response
 */
export const useReviseStyle = () => {
  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.SCRIPT_REWRITER],
    mutationFn: async ({
      sessionId,
      feedback
    }: {
      sessionId: string
      feedback: string
    }): Promise<ScriptRewriterResponse> => {
      // Revise the style with feedback
      const revisedSession = await reviseStyle(sessionId, { feedback })

      // Get the updated session state
      const sessionState = await getRewriteSession(revisedSession.sessionId)

      // Approve style to generate rewritten script
      const approvedSession = await approveStyle(sessionState.sessionId)

      // Transform to ScriptRewriterResponse format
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

      let finalStyleChanges: StyleChangesType = { tone: [], structure: [] }

      const sourceData = styleChanges || styleProfile

      if (sourceData) {
        let toneArray: string[] = []
        if (Array.isArray(sourceData.tone)) {
          toneArray = sourceData.tone
        } else if (sourceData.tone) {
          toneArray = [sourceData.tone]
        }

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
  })
}

export const useSaveScript = () => {
  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.SCRIPT_ANALYZER_SAVE],
    mutationFn: (data: SaveScriptDto) => saveScript(data)
  })
}

export const useSaveRewrittenScript = () => {
  return useMutation({
    mutationKey: [REACT_QUERY_KEYS.SCRIPT_REWRITER_SAVE],
    mutationFn: (data: SaveRewrittenScriptDto) => saveRewrittenScript(data)
  })
}

export const useSavedScripts = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.SCRIPT_ANALYZER_SAVED],
    queryFn: () => getSavedScripts()
  })
}

export const useSavedScriptsWithPagination = (
  page: number = 1,
  limit: number = 10,
  type?: ScriptAnalyzerTab
) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.SCRIPT_ANALYZER_SAVED, page, limit, type],
    queryFn: () => getSavedScripts(page, limit, type)
  })
}

export const useSavedRewrittenScripts = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.SCRIPT_REWRITER_SAVED],
    queryFn: () => getSavedRewrittenScripts()
  })
}

export const useSavedRewrittenScriptsWithPagination = (
  page: number = 1,
  limit: number = 10
) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.SCRIPT_REWRITER_SAVED, page, limit],
    queryFn: () => getSavedRewrittenScripts(page, limit)
  })
}
