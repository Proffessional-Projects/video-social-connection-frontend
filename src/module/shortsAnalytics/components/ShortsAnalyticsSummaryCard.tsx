import { TrendingUp } from 'lucide-react'

import Typography from '@/components/core/Typography'

export type ShortsAnalyticsMetricItem = {
  label: string
  value: string
}

export type ShortsAnalyticsSummaryCardProps = {
  isLoading: boolean
  channelName?: string
  subscribersLabel?: string
  statusLabel?: string
  metrics?: ShortsAnalyticsMetricItem[]
}

const ShortsAnalyticsSummaryCard = ({
  isLoading,
  channelName,
  subscribersLabel,
  statusLabel,
  metrics
}: ShortsAnalyticsSummaryCardProps) => {
  return (
    <div className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl transition-all duration-300 hover:border-blue-500/30 hover:bg-zinc-900/70 hover:shadow-xl hover:shadow-blue-500/20">
      {isLoading ? (
        <div className="animate-pulse">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="h-5 w-48 rounded bg-zinc-800" />
              <div className="h-4 w-32 rounded bg-zinc-800" />
            </div>
            <div className="h-6 w-20 rounded-lg bg-zinc-800" />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="space-y-2">
                <div className="h-3 w-24 rounded bg-zinc-800" />
                <div className="h-4 w-16 rounded bg-zinc-800" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="mb-6 flex items-start justify-between gap-2">
            <div>
              <Typography
                variant="subtitle"
                className="font-semibold text-white"
              >
                {channelName}
              </Typography>
              <Typography variant="verySmall" className="mt-1 text-gray-400">
                {subscribersLabel}
              </Typography>
            </div>

            {statusLabel ? (
              <span className="flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/20 px-4 py-2 text-xs font-semibold text-green-400">
                <TrendingUp className="size-4" />
                {statusLabel}
              </span>
            ) : null}
          </div>

          {metrics?.length ? (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {metrics.map((m) => (
                <div key={m.label}>
                  <Typography
                    variant="verySmall"
                    className="mb-2 text-gray-400"
                  >
                    {m.label}
                  </Typography>
                  <Typography
                    variant="extraSmall"
                    className="font-semibold text-white"
                  >
                    {m.value}
                  </Typography>
                </div>
              ))}
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}

export default ShortsAnalyticsSummaryCard
