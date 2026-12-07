import type { ComponentType } from 'react'

// UI Types (for existing components)
export type DashboardOverviewStat = {
  title: string
  value: number
  icon: ComponentType<{ className?: string }>
  iconClassName: string
  iconColorClassName: string
}

export type DashboardOverviewQuickAction = {
  title: string
  icon: ComponentType<{ className?: string }>
  iconBgClassName: string
  iconColorClassName: string
  to?: string
}

export type DashboardOverviewSavedVideo = {
  title: string
  platform: string
  views: string
}

export type DashboardOverviewSavedScript = {
  title: string
  status: string
  time: string
}

// API Response Types
export interface DashboardKPIs {
  savedVideos: number
  savedScripts: number
  channelsAnalyzed: number
  postsThisMonth: number
}

export interface RecentScript {
  id: string
  title: string
  type: 'analyzed' | 'rewritten'
  hookQuality?: number
  pacing?: number
  savedAt: string
}
