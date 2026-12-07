export interface VideoTranscriptRequest {
  videoUrl: string
}

export interface VideoTranscriptData {
  videoId: string
  videoUrl: string
  transcript: string
}

export interface ChannelTranscriptsRequest {
  channelUrl: string
  n?: number
}

export interface TranscriptItem {
  videoId: string
  videoUrl: string
  title: string
  transcript: string
  views?: number
  likes?: number
  publishedAt?: string
}

export interface UnavailableVideoItem {
  videoId: string
  videoUrl: string
  title: string
}

export interface ChannelTranscriptsData {
  channel: {
    channelId: string
    channelName: string
    channelUrl: string
  }
  requestedVideos: number
  transcriptsFound: number
  transcriptsUnavailable: number
  transcripts: TranscriptItem[]
  unavailableVideos: UnavailableVideoItem[]
}
