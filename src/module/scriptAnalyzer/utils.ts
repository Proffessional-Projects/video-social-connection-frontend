import type { ScriptRewriterResponse } from './types'

/**
 * Transforms API response to UI format for script rewriter
 * @param data - Script rewrite data from API
 * @returns Transformed response for UI
 */
export const transformScriptRewrite = (
  data: ScriptRewriterResponse
): ScriptRewriterResponse => {
  // Transform style changes from API arrays to UI format
  const toneAdjustments: string[] = data.styleChanges.tone || []
  const structureChanges: string[] = data.styleChanges.structure || []

  return {
    rewrittenScript: data.rewrittenScript,
    styleChanges: {
      tone: toneAdjustments,
      structure: structureChanges
    },
    referenceChannel: data.referenceChannel,
    referenceChannelUrl: data.referenceChannelUrl
  }
}
