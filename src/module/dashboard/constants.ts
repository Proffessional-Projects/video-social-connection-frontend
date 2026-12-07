import {
  BarChart3,
  Bookmark,
  FileText,
  Search,
  TrendingUp,
  Upload
} from 'lucide-react'

import strings from '@/locales/en.json'
import { ROUTES } from '@/routes'

import type {
  DashboardKPIs,
  DashboardOverviewQuickAction,
  DashboardOverviewStat
} from './types'

export const DASHBOARD_OVERVIEW_QUICK_ACTIONS: DashboardOverviewQuickAction[] =
  [
    {
      title: strings.dashboardOverview.quickActions.items.findViralContent,
      icon: TrendingUp,
      iconBgClassName: '',
      iconColorClassName: '',
      to: ROUTES.VIRAL_CONTENT
    },
    {
      title: strings.dashboardOverview.quickActions.items.analyzeChannel,
      icon: BarChart3,
      iconBgClassName: '',
      iconColorClassName: '',
      to: ROUTES.SHORTS_ANALYTICS
    },
    {
      title: strings.dashboardOverview.quickActions.items.advancedSearch,
      icon: Search,
      iconBgClassName: '',
      iconColorClassName: '',
      to: ROUTES.ADVANCED_SEARCH
    },
    {
      title: strings.dashboardOverview.quickActions.items.findCompetitors,
      icon: Search,
      iconBgClassName: '',
      iconColorClassName: '',
      to: ROUTES.COMPETITOR_FINDER
    },
    {
      title: strings.dashboardOverview.quickActions.items.analyzeScript,
      icon: FileText,
      iconBgClassName: '',
      iconColorClassName: '',
      to: ROUTES.SCRIPT_ANALYZER_REWRITER
    },
    {
      title: strings.dashboardOverview.quickActions.items.postContent,
      icon: Upload,
      iconBgClassName: '',
      iconColorClassName: '',
      to: ROUTES.MANUAL_POSTING
    }
  ]

// KPI stats with real data
export const DASHBOARD_OVERVIEW_STATS = (
  kpis: DashboardKPIs
): DashboardOverviewStat[] => [
  {
    title: strings.dashboardOverview.stats.savedVideos,
    value: kpis?.savedVideos ?? 0,
    icon: Bookmark,
    iconClassName: 'bg-blue-500/10',
    iconColorClassName: 'text-blue-500'
  },
  {
    title: strings.dashboardOverview.stats.savedScripts,
    value: kpis?.savedScripts ?? 0,
    icon: FileText,
    iconClassName: 'bg-blue-500/10',
    iconColorClassName: 'text-blue-500'
  },
  {
    title: strings.dashboardOverview.stats.channelsAnalyzed,
    value: kpis?.channelsAnalyzed ?? 0,
    icon: Search,
    iconClassName: 'bg-blue-500/10',
    iconColorClassName: 'text-blue-500'
  },
  {
    title: strings.dashboardOverview.stats.postsThisMonth,
    value: kpis?.postsThisMonth ?? 0,
    icon: Upload,
    iconClassName: 'bg-blue-500/10',
    iconColorClassName: 'text-blue-500'
  }
]
