// -------------------------
// API Request Types

import type { ScriptAnalyzerTab } from './constants'

// -------------------------
// Script Analyzer Types
// -------------------------
export interface AnalyzeScriptDto {
  script: string
  saveToLibrary?: boolean
}

export interface StyleChangesType {
  tone: string[]
  structure: string[]
}

export interface SaveScriptDto {
  title: string
  content: string
  summary?: string
  engagementScore?: number
  audienceTargeting?: string
  hookAnalysis?: HookAnalysis
  structureBreakdown?: StructureBreakdown
  ctaAnalysis?: string
  tone?: string
  strengths?: string[]
  retentionIssues?: string[]
  improvementSuggestions?: string[]
}

// -------------------------
// Script Rewriter Types (HITL Flow)
// -------------------------

// Start rewrite session request
export interface StartRewriteSessionRequest {
  script: string // 50–5000 chars
  referenceChannelUrl: string // Valid YouTube URL
  n?: number // 1–20, default 10
  custom_instructions?: string // Max 1000 chars, max 4 lines
}

// Legacy rewrite request (kept for backward compatibility)
export interface RewriteScriptDto {
  script: string
  referenceChannelUrl: string
  custom_instructions?: string // Optional custom instructions for regeneration
}

// Feedback request for revise-style and revise-final
export interface RewriteFeedbackRequest {
  feedback: string // 5–1000 chars
}

// Approve final request
export interface ApproveFinalRequest {
  saveToLibrary?: boolean
  title?: string // Max 120 chars
}

export interface SaveRewrittenScriptDto {
  title: string
  originalScript: string
  rewrittenScript: string
  referenceChannel: string
  referenceChannelUrl: string
  styleChanges: StyleChangesType
}

// -------------------------
// API Response Types
// -------------------------
export interface HookAnalysis {
  score: number
  analysis: string
  improvement: string
}

export interface StructureBreakdown {
  intro: string
  body: string
  outro: string
}

export interface ScriptAnalyzerResponse {
  summary: string
  tone: string
  engagement_score: number
  audience_targeting: string
  hook_analysis: HookAnalysis
  structure_breakdown: StructureBreakdown
  cta_analysis: string
  strengths: string[]
  retention_issues: string[]
  improvement_suggestions: string[]
  savedScriptId?: string
}

export interface SaveScriptResponse {
  id: string
}

// HITL Session Types
export type RewriteSessionStatus =
  | 'awaiting_style_approval'
  | 'awaiting_final_approval'
  | 'completed'
  | 'draft'
  | 'cancelled'

export interface RewriteSessionLimits {
  maxStyleRevisions: number
  maxRewriteRevisions: number
  styleRevisionsUsed: number
  rewriteRevisionsUsed: number
  videosUsedForStyle: number
}

export interface RewriteSessionReferenceChannel {
  name: string | null
  description: string | null
  subscriberCount: number | null
  videoCount: number | null
  channelUrl: string
}

export interface RewriteSessionSamplesAnalyzed {
  totalVideosFound: number
  videosUsedForStyle: number
  transcriptsFetched: number
  transcriptsFailed: number
}

export interface RewriteSessionArtifacts {
  styleProfile: Record<string, unknown> | null
  rewrittenScript: string | null
  styleChanges: Record<string, unknown> | null
}

export interface RewriteSessionTokenUsage {
  estimatedInputTokens: number
  estimatedOutputTokens: number
  totalAiCalls: number
  estimateMethod?: string
}

export interface RewriteSessionData {
  sessionId: string
  status: RewriteSessionStatus
  nextAction: string | null
  limits: RewriteSessionLimits
  referenceChannel: RewriteSessionReferenceChannel
  samplesAnalyzed: RewriteSessionSamplesAnalyzed
  artifacts: RewriteSessionArtifacts
  tokenUsage: RewriteSessionTokenUsage
  updatedAt: string
  completedAt: string | null
  savedScriptId?: string | null
}

// API Response envelope
export interface ScriptRewriterApiResponse<T> {
  data: T
  status: number
  message: string
  success?: boolean
}

// Legacy response (kept for backward compatibility)
export interface ScriptRewriterResponse {
  rewrittenScript: string
  styleChanges: StyleChangesType
  referenceChannel: string
  referenceChannelUrl: string
  sessionId?: string // Added for revise-style API calls
}

export interface SavedScript {
  _id: string
  id: string
  userId: string
  title: string
  content: string
  type: ScriptAnalyzerTab
  strengths: []
  retentionIssues: []
  improvementSuggestions: []
  originalScript: string
  rewrittenScript: string
  referenceChannel: string
  referenceChannelUrl: string
  styleChanges: StyleChangesType
  createdAt: string
  updatedAt: string
  __v: number
  // For analyzed scripts
  summary?: string
  engagement_score?: number
  tone?: string
  retention_issues?: string[]
  improvement_suggestions?: string[]
  audience_targeting?: string
  hook_analysis?: HookAnalysis
  structure_breakdown?: StructureBreakdown
  cta_analysis?: string
}
