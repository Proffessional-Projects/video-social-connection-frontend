import type { ComponentType } from 'react'
import {
  // BarChart3,
  CreditCard,
  FileScan,
  FileText,
  LayoutGrid,
  // Search,
  TrendingUp,
  Upload,
  User,
  Users
} from 'lucide-react'

import { ROUTES } from '@/routes'

export type DashboardNavLabelKey =
  | 'dashboard'
  | 'viralContent'
  | 'shortsAnalytics'
  | 'advancedSearch'
  | 'competitorFinder'
  | 'scriptAnalyzerRewriter'
  | 'generateTranscript'
  | 'manualPosting'
  | 'billing'
  | 'profile'

export type DashboardNavItem = {
  labelKey: DashboardNavLabelKey
  to: string
  icon: ComponentType<{ className?: string }>
}

export const DASHBOARD_PRIMARY_NAV: DashboardNavItem[] = [
  { labelKey: 'dashboard', to: ROUTES.DASHBOARD, icon: LayoutGrid },
  { labelKey: 'viralContent', to: ROUTES.VIRAL_CONTENT, icon: TrendingUp },
  // { labelKey: 'shortsAnalytics', to: ROUTES.SHORTS_ANALYTICS, icon: BarChart3 },
  // { labelKey: 'advancedSearch', to: ROUTES.ADVANCED_SEARCH, icon: Search },
  { labelKey: 'competitorFinder', to: ROUTES.COMPETITOR_FINDER, icon: Users },
  {
    labelKey: 'scriptAnalyzerRewriter',
    to: ROUTES.SCRIPT_ANALYZER_REWRITER,
    icon: FileText
  },
  {
    labelKey: 'generateTranscript',
    to: ROUTES.TRANSCRIPT,
    icon: FileScan
  },
  {
    labelKey: 'manualPosting',
    to: ROUTES.MANUAL_POSTING,
    icon: Upload
  }
]

export const DASHBOARD_SECONDARY_NAV: DashboardNavItem[] = [
  { labelKey: 'billing', to: ROUTES.BILLING, icon: CreditCard },
  { labelKey: 'profile', to: ROUTES.PROFILE, icon: User }
]
