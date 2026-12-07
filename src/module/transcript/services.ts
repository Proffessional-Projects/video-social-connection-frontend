import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import type { HttpResponse } from '@/module/common/types'
import type { AsyncJobCreated } from '@/module/jobs/types'

import type {
  ChannelTranscriptsData,
  ChannelTranscriptsRequest,
  VideoTranscriptData,
  VideoTranscriptRequest
} from './types'

export const fetchVideoTranscript = async (
  req: VideoTranscriptRequest
): Promise<VideoTranscriptData> => {
  const response = await axiosInstance.post<HttpResponse<VideoTranscriptData>>(
    ENDPOINTS.SCRIPT_REWRITER_VIDEO_TRANSCRIPT,
    req
  )
  return response.data.data
}

export const fetchChannelTranscripts = async (
  req: ChannelTranscriptsRequest
): Promise<ChannelTranscriptsData> => {
  const response = await axiosInstance.post<
    HttpResponse<ChannelTranscriptsData>
  >(ENDPOINTS.SCRIPT_REWRITER_CHANNEL_TRANSCRIPTS, req)
  return response.data.data
}

export const fetchChannelTranscriptsAsync = async (
  req: ChannelTranscriptsRequest
): Promise<AsyncJobCreated> => {
  const response = await axiosInstance.post<HttpResponse<AsyncJobCreated>>(
    ENDPOINTS.SCRIPT_REWRITER_CHANNEL_TRANSCRIPTS_ASYNC,
    req,
    {
      validateStatus: (status) =>
        status === 200 || status === 201 || status === 202,
      skipSuccessToast: true
    } as {
      validateStatus?: (status: number) => boolean
      skipSuccessToast?: boolean
    }
  )

  if (!response.data?.data?.jobId) {
    throw new Error('Failed to start channel transcripts job')
  }

  return response.data.data
}
