export type CompetitorFinderRequest = {
  channelUrl: string
}

export interface Competitor {
  channelId: string
  channelName: string
  subscribers: number
  avgViews: number
  similarity: number
  thumbnail?: string
  commonTopics: string[]
}

export type ChannelAnalysis = {
  channelName: string
  subscribers: number
  extractedData?: {
    commonTitles?: string[]
    commonTags?: string[]
    commonDescriptions?: string[]
    transcriptInsights?: string[]
  }
}

export type CompetitorFinderResponse = {
  analysis: ChannelAnalysis
  competitors: Competitor[]
  insights: string[]
}

// API response shapes (as returned by backend)
export type ApiSampleVideo = {
  title?: string
  views?: number
  likes?: number
}

export type ApiCompetitor = {
  channelId: string
  channelName: string
  channelUrl?: string
  channelThumbnail?: string
  subscribers: number
  sampleVideo?: ApiSampleVideo
  subscriberScore?: number
  relevanceScore?: number
  totalScore?: number
  similarityPercentage?: number
  commonTopics: string[]
  reason?: string
}

export type ApiTargetChannel = {
  channelId: string
  channelName: string
  channelUrl?: string
  subscribers: number
  channelThumbnail?: string
  videoCount?: number
  detectedNiches?: string[]
}

export type ApiCompetitorFinderResponse = {
  targetChannel: ApiTargetChannel
  extractedKeywords?: string[]
  competitors: ApiCompetitor[]
  insights?: string[]
}
