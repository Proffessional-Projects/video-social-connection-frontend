import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useQuery } from '@tanstack/react-query'

import { fetchShortsAnalytics } from './services'
import type { ShortsAnalyticsRequest } from './types'

export const useShortsAnalytics = (
  req: ShortsAnalyticsRequest,
  enabled: boolean
) => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.SHORTS_ANALYTICS, req],
    queryFn: () => fetchShortsAnalytics(req),
    enabled,
    retry: false
  })
}
