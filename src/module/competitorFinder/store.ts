import { create } from 'zustand'

import type { ApiCompetitorFinderResponse } from './types'

interface CompetitorFinderState {
  channelUrl: string
  submittedUrl: string | null
  data: ApiCompetitorFinderResponse | null
  setChannelUrl: (url: string) => void
  setSubmittedUrl: (url: string | null) => void
  setData: (data: ApiCompetitorFinderResponse | null) => void
}

export const useCompetitorFinderStore = create<CompetitorFinderState>()(
  (set) => ({
    channelUrl: '',
    submittedUrl: null,
    data: null,
    setChannelUrl: (url) => set({ channelUrl: url }),
    setSubmittedUrl: (url) => set({ submittedUrl: url }),
    setData: (data) => set({ data })
  })
)
