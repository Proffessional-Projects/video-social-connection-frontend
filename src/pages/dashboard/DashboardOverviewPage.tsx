import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'

import Typography from '@/components/core/Typography'
import AnalyticsCard from '@/components/dashboard/AnalyticsCard'
import SectionHeader from '@/components/project_components/SectionHeader'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import { POSITION } from '@/module/common/constants/common'
import RecentScriptsList from '@/module/dashboard/components/RecentScriptsList'
import RecentVideosList from '@/module/dashboard/components/RecentVideosList'
import {
  DASHBOARD_OVERVIEW_QUICK_ACTIONS,
  DASHBOARD_OVERVIEW_STATS
} from '@/module/dashboard/constants'
import {
  useDashboardKPIs,
  useRecentScripts,
  useRecentVideos
} from '@/module/dashboard/hooks'
import { ROUTES } from '@/routes'

const DashboardOverviewPage = () => {
  const { user } = useAuthStore()
  const { data: kpis, isLoading: kpisLoading } = useDashboardKPIs()
  const { data: recentVideos = [], isLoading: videosLoading } =
    useRecentVideos()
  const { data: recentScripts = [], isLoading: scriptsLoading } =
    useRecentScripts()

  const displayName =
    user?.name?.split(' ')?.[0] ||
    user?.user_name ||
    strings.dashboardOverview.fallbackName

  return (
    <section className="mx-auto w-full max-w-7xl space-y-5 2xl:space-y-8">
      <SectionHeader
        title={strings.dashboardOverview.welcomeBack.replace(
          '{{name}}',
          displayName
        )}
        subtitle={strings.dashboardOverview.subtitle}
        titleClassName="gradient-text text-xl font-semibold tracking-wide 2xl:text-2xl"
        icon={
          <Sparkles className="size-4 animate-pulse text-blue-500 2xl:size-6" />
        }
        iconPosition={POSITION.RIGHT}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DASHBOARD_OVERVIEW_STATS(
          kpis ?? {
            savedVideos: 0,
            savedScripts: 0,
            channelsAnalyzed: 0,
            postsThisMonth: 0
          }
        ).map((s) => {
          const Icon = s.icon
          return (
            <AnalyticsCard
              key={s.title}
              title={s.title}
              value={s.value}
              isLoading={kpisLoading}
              icon={<Icon className={cn('size-5', s.iconColorClassName)} />}
              iconClassName={s.iconClassName}
            />
          )
        })}
      </div>

      <div className="space-y-4">
        <Typography variant="title" className="font-semibold">
          {strings.dashboardOverview.quickActions.title}
        </Typography>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {DASHBOARD_OVERVIEW_QUICK_ACTIONS.map((a) => {
            const Icon = a.icon
            return (
              <Link
                key={a.title}
                to={a.to || ROUTES.DASHBOARD}
                className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 backdrop-blur-xl transition-all duration-300 hover:border-blue-500/30 hover:bg-zinc-900/70 hover:shadow-xl hover:shadow-blue-500/20"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative">
                  <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 shadow-lg shadow-blue-500/20 transition-all group-hover:rotate-3 group-hover:scale-110 2xl:size-12">
                    <Icon className="size-6 text-white" />
                  </div>
                  <Typography
                    variant="verySmall"
                    className="mb-1 font-semibold text-white"
                  >
                    {a.title}
                  </Typography>
                  <div className="mt-2 flex items-center gap-1 text-xs font-medium text-gray-400 transition-colors group-hover:text-blue-400 2xl:text-sm">
                    {strings.dashboardOverview.quickActions.getStarted}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <Typography variant="subtitle" className="font-semibold text-white">
              {strings.dashboardOverview.recentlySavedVideos.title}
            </Typography>
            <Link
              to={ROUTES.SAVED_VIDEOS}
              className="flex items-center gap-1 text-xs font-medium text-blue-400 transition-colors hover:text-blue-300 2xl:text-sm"
            >
              {strings.dashboardOverview.recentlySavedVideos.viewAll}
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            <RecentVideosList
              videos={recentVideos}
              isLoading={videosLoading}
              maxItems={10}
            />
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <Typography variant="subtitle" className="font-semibold text-white">
              {strings.dashboardOverview.recentlySavedScripts.title}
            </Typography>
            <Link
              to={ROUTES.SCRIPT_ANALYZER_SAVED_SCRIPTS}
              className="flex items-center gap-1 text-xs font-medium text-blue-400 transition-colors hover:text-blue-300 2xl:text-sm"
            >
              {strings.dashboardOverview.recentlySavedScripts.viewAll}
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            <RecentScriptsList
              scripts={recentScripts}
              isLoading={scriptsLoading}
              maxItems={10}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default DashboardOverviewPage
