import axiosInstance from '@/api/axiosInstance'
import { ENDPOINTS } from '@/api/endpoints'
import type { HttpResponse } from '@/module/common/types'

import type { ViralContentVideo } from '../viral/types'

import type { DashboardKPIs, RecentScript } from './types'

/**
 * Get Dashboard KPIs
 * Retrieves key performance indicators for the authenticated user's dashboard
 */
export const getDashboardKPIs = async (): Promise<DashboardKPIs> => {
  const response = await axiosInstance.get<HttpResponse<DashboardKPIs>>(
    ENDPOINTS.DASHBOARD_KPIS
  )

  return response.data.data
}

/**
 * Get Recent Videos
 * Retrieves the 10 most recently saved videos for the authenticated user
 */
export const getRecentVideos = async (): Promise<ViralContentVideo[]> => {
  const response = await axiosInstance.get<HttpResponse<ViralContentVideo[]>>(
    ENDPOINTS.DASHBOARD_RECENT_VIDEOS
  )

  return response.data.data
}

/**
 * Get Recent Scripts
 * Retrieves the 10 most recently saved scripts for the authenticated user
 */
export const getRecentScripts = async (): Promise<RecentScript[]> => {
  const response = await axiosInstance.get<HttpResponse<RecentScript[]>>(
    ENDPOINTS.DASHBOARD_RECENT_SCRIPTS
  )

  return response.data.data
}
