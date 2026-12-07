import { REACT_QUERY_KEYS } from '@/api/queryKeys'
import { useQuery } from '@tanstack/react-query'

import { getDashboardKPIs, getRecentScripts, getRecentVideos } from './services'

/**
 * Hook to fetch dashboard KPIs
 */
export const useDashboardKPIs = () => {
  return useQuery({
    queryKey: [REACT_QUERY_KEYS.DASHBOARD, REACT_QUERY_KEYS.DASHBOARD_KPIS],
    queryFn: getDashboardKPIs
  })
}

/**
 * Hook to fetch recent videos
 */
export const useRecentVideos = () => {
  return useQuery({
    queryKey: [
      REACT_QUERY_KEYS.DASHBOARD,
      REACT_QUERY_KEYS.DASHBOARD_RECENT_VIDEOS
    ],
    queryFn: getRecentVideos
  })
}

/**
 * Hook to fetch recent scripts
 */
export const useRecentScripts = () => {
  return useQuery({
    queryKey: [
      REACT_QUERY_KEYS.DASHBOARD,
      REACT_QUERY_KEYS.DASHBOARD_RECENT_SCRIPTS
    ],
    queryFn: getRecentScripts
  })
}
