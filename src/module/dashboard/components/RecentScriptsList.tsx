import { Clock, FileText } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'

import type { RecentScript } from '../types'
import { transformRecentScript } from '../utils'

type RecentScriptsListProps = {
  scripts: RecentScript[]
  isLoading?: boolean
  maxItems?: number
}

const RecentScriptsList = ({
  scripts,
  isLoading = false,
  maxItems = 5
}: RecentScriptsListProps) => {
  const transformedScripts = scripts
    .slice(0, maxItems)
    .map(transformRecentScript)

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="flex animate-pulse items-start gap-3 rounded-xl p-2"
          >
            <div className="size-10 rounded-xl bg-zinc-800" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded bg-zinc-800" />
              <div className="h-3 w-1/2 rounded bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (transformedScripts.length === 0) {
    return (
      <Typography
        variant="extraSmall"
        className="py-8 text-center text-gray-400"
      >
        {strings.dashboardOverview.recentlySavedScripts.empty}
      </Typography>
    )
  }

  return (
    <>
      {transformedScripts.map((s) => {
        const isRewritten = s.status === 'Rewritten'
        const iconBgClassName = isRewritten
          ? 'bg-orange-400/10 group-hover:bg-orange-400/20'
          : 'bg-blue-500/10 group-hover:bg-blue-500/20'
        const iconTextClassName = isRewritten
          ? 'text-orange-400'
          : 'text-blue-500'
        const badgeClassName = isRewritten
          ? 'border-orange-400/30 bg-orange-500/10 text-orange-400'
          : 'border-blue-500/30 bg-blue-500/10 text-blue-400'

        return (
          <div
            key={s.id}
            className="group flex items-start gap-3 rounded-xl p-2 transition-all hover:bg-zinc-800/50"
          >
            <div
              className={cn(
                'flex size-10 items-center justify-center rounded-xl transition-colors',
                iconBgClassName
              )}
            >
              <FileText className={cn('size-5', iconTextClassName)} />
            </div>
            <div className="min-w-0 flex-1">
              <Typography
                variant="verySmall"
                className={`mb-1 truncate font-medium text-white`}
              >
                {s.title}
              </Typography>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={cn(
                    'rounded-md border px-2 py-0.5 text-[10px] 2xl:text-xs',
                    badgeClassName
                  )}
                >
                  {s.status}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-gray-400 2xl:text-xs">
                  <Clock className="size-3" />
                  {s.time}
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </>
  )
}

export default RecentScriptsList
